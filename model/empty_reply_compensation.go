package model

import (
	"strings"
	"sync"
	"sync/atomic"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/logger"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const (
	EmptyReplyMinAgeSeconds     int64 = 15
	EmptyReplySelfWindowDays          = 7
	EmptyReplySelfWindowSeconds int64 = EmptyReplySelfWindowDays * 24 * 3600
	EmptyReplyUserBatchLimit          = 200
	EmptyReplyAdminBatchLimit         = 500
)

// EmptyReplyRefund tracks compensated empty-reply consume logs by primary key log_id
// so neither concurrent user clicks nor admin batch runs can ever double-refund a log.
type EmptyReplyRefund struct {
	LogId        int    `json:"log_id" gorm:"column:log_id;primaryKey;autoIncrement:false"`
	UserId       int    `json:"user_id" gorm:"column:user_id;index"`
	ModelName    string `json:"model_name" gorm:"column:model_name;type:varchar(128);default:''"`
	PromptTokens int    `json:"prompt_tokens" gorm:"column:prompt_tokens;default:0"`
	Quota        int    `json:"quota" gorm:"column:quota"`
	CreatedAt    int64  `json:"created_at" gorm:"column:created_at;bigint;index"`
}

func (EmptyReplyRefund) TableName() string {
	return "empty_reply_refunds"
}

var nonChatZeroCompletionPatterns = []string{
	"embed",
	"bge-",
	"m3e",
	"rerank",
	"moderation",
	"dall-e",
	"flux",
	"midjourney",
	"mj_",
	"stable-diffusion",
	"imagen",
	"ideogram",
	"recraft",
	"jimeng",
	"seedream",
	"gpt-image",
	"cogview",
	"kolors",
	"tts",
	"whisper",
	"speech",
	"suno",
	"chirp",
	"kling",
	"sora",
	"veo",
	"hailuo",
	"vidu",
	"wanx",
	"luma",
	"runway",
}

// IsEligibleEmptyReplyModel returns true for chat/text generation models where
// completion_tokens == 0 indicates an abnormal empty reply, and false for
// embeddings, rerankers, moderation, image, audio, music, or video models where
// completion_tokens == 0 is expected normal billing behavior.
func IsEligibleEmptyReplyModel(modelName string) bool {
	normalized := strings.ToLower(strings.TrimSpace(modelName))
	if normalized == "" {
		return false
	}
	for _, pat := range nonChatZeroCompletionPatterns {
		if strings.Contains(normalized, pat) {
			return false
		}
	}
	return true
}

func buildEligibleEmptyReplyModelSQL(columnExpr string) (string, []any) {
	clauses := make([]string, 0, len(nonChatZeroCompletionPatterns)+1)
	args := make([]any, 0, len(nonChatZeroCompletionPatterns))
	clauses = append(clauses, columnExpr+" <> ''")
	for _, pat := range nonChatZeroCompletionPatterns {
		clauses = append(clauses, "LOWER("+columnExpr+") NOT LIKE ?")
		args = append(args, "%"+pat+"%")
	}
	return strings.Join(clauses, " AND "), args
}

type PendingEmptyReplyItem struct {
	Id               int    `json:"id"`
	CreatedAt        int64  `json:"created_at"`
	ModelName        string `json:"model_name"`
	TokenName        string `json:"token_name"`
	PromptTokens     int    `json:"prompt_tokens"`
	CompletionTokens int    `json:"completion_tokens"`
	Quota            int    `json:"quota"`
	UseTime          int    `json:"use_time"`
	IsStream         bool   `json:"is_stream"`
}

type UserEmptyReplyStatusPayload struct {
	WindowDays         int                     `json:"window_days"`
	PendingCount       int64                   `json:"pending_count"`
	PendingQuota       int64                   `json:"pending_quota"`
	TotalRefundedCount int64                   `json:"total_refunded_count"`
	TotalRefundedQuota int64                   `json:"total_refunded_quota"`
	PendingLogs        []PendingEmptyReplyItem `json:"pending_logs"`
	RecentRefunds      []EmptyReplyRefund      `json:"recent_refunds"`
}

type EmptyReplyCompensateResult struct {
	Count   int   `json:"count"`
	Quota   int64 `json:"quota"`
	Failed  int   `json:"failed"`
	Skipped int   `json:"skipped"`
}

type emptyReplyCandidateRow struct {
	Id               int    `gorm:"column:id"`
	UserId           int    `gorm:"column:user_id"`
	Username         string `gorm:"column:username"`
	TokenName        string `gorm:"column:token_name"`
	TokenId          int    `gorm:"column:token_id"`
	ModelName        string `gorm:"column:model_name"`
	PromptTokens     int    `gorm:"column:prompt_tokens"`
	CompletionTokens int    `gorm:"column:completion_tokens"`
	Quota            int    `gorm:"column:quota"`
	ChannelId        int    `gorm:"column:channel_id"`
	Group            string `gorm:"column:group"`
	UseTime          int    `gorm:"column:use_time"`
	IsStream         bool   `gorm:"column:is_stream"`
	CreatedAt        int64  `gorm:"column:created_at"`
}

var (
	compensateEmptyGlobalMu sync.Mutex
	lotteryTableChecked     atomic.Bool
	lotteryTablePresent     atomic.Bool
)

func hasLotteryAccountsTable(tx *gorm.DB) bool {
	if lotteryTableChecked.Load() {
		return lotteryTablePresent.Load()
	}
	exists := tx != nil && tx.Migrator().HasTable("lottery_accounts")
	lotteryTablePresent.Store(exists)
	lotteryTableChecked.Store(true)
	return exists
}

func groupColumnExpr() string {
	if common.UsingMainDatabase(common.DatabaseTypePostgreSQL) {
		return `l."group"`
	}
	return "l.`group`"
}

func GetUserEmptyReplyCompensationStatus(userId int) (*UserEmptyReplyStatusPayload, error) {
	if userId <= 0 {
		return nil, common.NewMessage("Unauthorized")
	}
	now := common.GetTimestamp()
	minCreatedAt := now - EmptyReplySelfWindowSeconds
	maxCreatedAt := now - EmptyReplyMinAgeSeconds

	modelSQL, modelArgs := buildEligibleEmptyReplyModelSQL("l.model_name")

	var agg struct {
		Count int64 `gorm:"column:count"`
		Quota int64 `gorm:"column:quota"`
	}
	baseWhere := `l.user_id = ? AND l.type = ? AND l.completion_tokens = 0 AND l.quota > 0 AND l.created_at >= ? AND l.created_at <= ? AND r.log_id IS NULL AND ` + modelSQL
	baseArgs := append([]any{userId, LogTypeConsume, minCreatedAt, maxCreatedAt}, modelArgs...)

	if err := DB.Raw(
		`SELECT COUNT(*) AS count, COALESCE(SUM(l.quota), 0) AS quota FROM logs l LEFT JOIN empty_reply_refunds r ON r.log_id = l.id WHERE `+baseWhere,
		baseArgs...,
	).Scan(&agg).Error; err != nil {
		return nil, err
	}

	pendingLogs := make([]PendingEmptyReplyItem, 0)
	if agg.Count > 0 {
		if err := DB.Raw(
			`SELECT l.id, l.created_at, l.model_name, l.token_name, l.prompt_tokens, l.completion_tokens, l.quota, l.use_time, l.is_stream
			 FROM logs l
			 LEFT JOIN empty_reply_refunds r ON r.log_id = l.id
			 WHERE `+baseWhere+`
			 ORDER BY l.created_at DESC, l.id DESC
			 LIMIT 50`,
			baseArgs...,
		).Scan(&pendingLogs).Error; err != nil {
			return nil, err
		}
	}

	var histAgg struct {
		Count int64 `gorm:"column:count"`
		Quota int64 `gorm:"column:quota"`
	}
	_ = DB.Model(&EmptyReplyRefund{}).
		Select("COUNT(*) AS count, COALESCE(SUM(quota), 0) AS quota").
		Where("user_id = ?", userId).
		Scan(&histAgg).Error

	recentRefunds := make([]EmptyReplyRefund, 0)
	_ = DB.Where("user_id = ?", userId).
		Order("created_at DESC, log_id DESC").
		Limit(30).
		Find(&recentRefunds).Error

	return &UserEmptyReplyStatusPayload{
		WindowDays:         EmptyReplySelfWindowDays,
		PendingCount:       agg.Count,
		PendingQuota:       agg.Quota,
		TotalRefundedCount: histAgg.Count,
		TotalRefundedQuota: histAgg.Quota,
		PendingLogs:        pendingLogs,
		RecentRefunds:      recentRefunds,
	}, nil
}

func compensateSingleEmptyReplyRow(r emptyReplyCandidateRow) (bool, error) {
	if r.Id <= 0 || r.UserId <= 0 || r.Quota <= 0 || r.CompletionTokens != 0 {
		return false, nil
	}
	if !IsEligibleEmptyReplyModel(r.ModelName) {
		return false, nil
	}

	nowTs := common.GetTimestamp()
	alreadyRefunded := false

	err := DB.Transaction(func(tx *gorm.DB) error {
		claim := EmptyReplyRefund{
			LogId:        r.Id,
			UserId:       r.UserId,
			ModelName:    r.ModelName,
			PromptTokens: r.PromptTokens,
			Quota:        r.Quota,
			CreatedAt:    nowTs,
		}
		res := tx.Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "log_id"}},
			DoNothing: true,
		}).Create(&claim)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			alreadyRefunded = true
			return nil
		}

		if err := creditTopUpQuota(tx, r.UserId, r.Quota, nil); err != nil {
			return err
		}

		if err := tx.Model(&User{}).Where("id = ?", r.UserId).
			Update("used_quota", gorm.Expr("CASE WHEN used_quota > ? THEN used_quota - ? ELSE 0 END", r.Quota, r.Quota)).Error; err != nil {
			return err
		}

		if hasLotteryAccountsTable(tx) {
			_ = tx.Exec(
				"UPDATE lottery_accounts SET spend_progress_quota = CASE WHEN spend_progress_quota > ? THEN spend_progress_quota - ? ELSE 0 END, token_progress = CASE WHEN token_progress > ? THEN token_progress - ? ELSE 0 END WHERE user_id = ?",
				r.Quota, r.Quota, r.PromptTokens, r.PromptTokens, r.UserId,
			).Error
		}
		return nil
	})
	if err != nil {
		return false, err
	}
	if alreadyRefunded {
		return false, nil
	}

	syncCreditUserQuotaCache(r.UserId, r.Quota, common.LogText("empty reply compensation"))

	if r.ChannelId > 0 {
		UpdateChannelUsedQuota(r.ChannelId, -r.Quota)
	}
	if r.TokenId > 0 {
		if tok, tokErr := GetTokenById(r.TokenId); tokErr == nil && tok != nil && !tok.UnlimitedQuota {
			if incErr := IncreaseTokenQuota(tok.Id, tok.Key, r.Quota); incErr != nil {
				common.SysLog(common.LogText("empty reply compensation: refund token quota failed (log=%d token=%d): %s", r.Id, tok.Id, incErr.Error()))
			}
		}
	}

	other := NewLogOther()
	other.SetPublic("compensation", "empty_reply")
	other.SetPublic("original_log_id", r.Id)
	content := common.NewMessage("Empty reply compensation: refunded {{quota}} (original log #{{log_id}}, model {{model}})", map[string]any{
		"quota":  logger.FormatQuota(r.Quota),
		"log_id": r.Id,
		"model":  r.ModelName,
	})
	RecordTaskBillingLog(RecordTaskBillingLogParams{
		UserId:    r.UserId,
		LogType:   LogTypeRefund,
		Content:   []*common.Message{content},
		ChannelId: r.ChannelId,
		ModelName: r.ModelName,
		Quota:     r.Quota,
		TokenId:   r.TokenId,
		Group:     r.Group,
		Other:     other,
	})
	return true, nil
}

func CompensateUserEmptyReplies(userId int, logIds []int) (*EmptyReplyCompensateResult, error) {
	if userId <= 0 {
		return nil, common.NewMessage("Unauthorized")
	}
	now := common.GetTimestamp()
	minCreatedAt := now - EmptyReplySelfWindowSeconds
	maxCreatedAt := now - EmptyReplyMinAgeSeconds

	modelSQL, modelArgs := buildEligibleEmptyReplyModelSQL("l.model_name")
	whereSQL := `l.user_id = ? AND l.type = ? AND l.completion_tokens = 0 AND l.quota > 0 AND l.created_at >= ? AND l.created_at <= ? AND r.log_id IS NULL AND ` + modelSQL
	args := append([]any{userId, LogTypeConsume, minCreatedAt, maxCreatedAt}, modelArgs...)

	cleanIds := make([]int, 0, len(logIds))
	for _, id := range logIds {
		if id > 0 {
			cleanIds = append(cleanIds, id)
		}
	}
	if len(cleanIds) > 0 {
		if len(cleanIds) > EmptyReplyUserBatchLimit {
			cleanIds = cleanIds[:EmptyReplyUserBatchLimit]
		}
		whereSQL += ` AND l.id IN ?`
		args = append(args, cleanIds)
	}

	var rows []emptyReplyCandidateRow
	grpCol := groupColumnExpr()
	if err := DB.Raw(
		`SELECT l.id, l.user_id, l.username, l.token_name, l.token_id, l.model_name,
		        l.prompt_tokens, l.completion_tokens, l.quota, l.channel_id,
		        `+grpCol+` AS "group", l.use_time, l.is_stream, l.created_at
		 FROM logs l
		 LEFT JOIN empty_reply_refunds r ON r.log_id = l.id
		 WHERE `+whereSQL+`
		 ORDER BY l.id ASC
		 LIMIT ?`,
		append(args, EmptyReplyUserBatchLimit)...,
	).Scan(&rows).Error; err != nil {
		return nil, err
	}

	res := &EmptyReplyCompensateResult{}
	for _, row := range rows {
		refunded, err := compensateSingleEmptyReplyRow(row)
		if err != nil {
			res.Failed++
			continue
		}
		if !refunded {
			res.Skipped++
			continue
		}
		res.Count++
		res.Quota += int64(row.Quota)
	}
	return res, nil
}

func PreviewAllEmptyReplyCompensation() (int64, int64, error) {
	maxCreatedAt := common.GetTimestamp() - EmptyReplyMinAgeSeconds
	modelSQL, modelArgs := buildEligibleEmptyReplyModelSQL("l.model_name")
	args := append([]any{LogTypeConsume, maxCreatedAt}, modelArgs...)

	var agg struct {
		Count int64 `gorm:"column:count"`
		Quota int64 `gorm:"column:quota"`
	}
	err := DB.Raw(
		`SELECT COUNT(*) AS count, COALESCE(SUM(l.quota), 0) AS quota
		 FROM logs l
		 LEFT JOIN empty_reply_refunds r ON r.log_id = l.id
		 WHERE l.type = ? AND l.completion_tokens = 0 AND l.quota > 0 AND l.created_at <= ? AND r.log_id IS NULL AND `+modelSQL,
		args...,
	).Scan(&agg).Error
	return agg.Count, agg.Quota, err
}

func CompensateAllEmptyReplies() (*EmptyReplyCompensateResult, error) {
	compensateEmptyGlobalMu.Lock()
	defer compensateEmptyGlobalMu.Unlock()

	maxCreatedAt := common.GetTimestamp() - EmptyReplyMinAgeSeconds
	modelSQL, modelArgs := buildEligibleEmptyReplyModelSQL("l.model_name")
	args := append([]any{LogTypeConsume, maxCreatedAt}, modelArgs...)

	var rows []emptyReplyCandidateRow
	grpCol := groupColumnExpr()
	if err := DB.Raw(
		`SELECT l.id, l.user_id, l.username, l.token_name, l.token_id, l.model_name,
		        l.prompt_tokens, l.completion_tokens, l.quota, l.channel_id,
		        `+grpCol+` AS "group", l.use_time, l.is_stream, l.created_at
		 FROM logs l
		 LEFT JOIN empty_reply_refunds r ON r.log_id = l.id
		 WHERE l.type = ? AND l.completion_tokens = 0 AND l.quota > 0 AND l.created_at <= ? AND r.log_id IS NULL AND `+modelSQL+`
		 ORDER BY l.id ASC
		 LIMIT ?`,
		append(args, EmptyReplyAdminBatchLimit)...,
	).Scan(&rows).Error; err != nil {
		return nil, err
	}

	res := &EmptyReplyCompensateResult{}
	for _, row := range rows {
		refunded, err := compensateSingleEmptyReplyRow(row)
		if err != nil {
			res.Failed++
			continue
		}
		if !refunded {
			res.Skipped++
			continue
		}
		res.Count++
		res.Quota += int64(row.Quota)
	}
	return res, nil
}
