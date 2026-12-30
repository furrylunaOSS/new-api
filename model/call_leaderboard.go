package model

import (
	"fmt"
	"math"
	"strconv"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/logger"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const (
	DailyTop3RebateRatePct      = 5
	dailyRebateLaunchOptionKey  = "daily_call_rebate.launch_date"
	callLeaderboardDefaultLimit = 10
)

var callLeaderboardLoc = time.FixedZone("UTC+8", 8*3600)

type DailyCallRebate struct {
	Id             int    `json:"id" gorm:"primaryKey;autoIncrement"`
	SettleDate     int    `json:"settle_date" gorm:"not null;uniqueIndex:idx_daily_call_rebate_date_rank"`
	Rank           int    `json:"rank" gorm:"not null;uniqueIndex:idx_daily_call_rebate_date_rank"`
	UserId         int    `json:"user_id" gorm:"not null;index"`
	MaskedName     string `json:"masked_name" gorm:"type:varchar(64);not null;default:''"`
	CallCount      int64  `json:"call_count" gorm:"not null;default:0"`
	RechargedQuota int64  `json:"-" gorm:"not null;default:0"`
	RebateQuota    int64  `json:"-" gorm:"not null;default:0"`
	CreatedAt      int64  `json:"created_at" gorm:"bigint"`
}

func (DailyCallRebate) TableName() string {
	return "daily_call_rebates"
}

type MaskedCallerEntry struct {
	Rank         int     `json:"rank"`
	MaskedName   string  `json:"masked_name"`
	AliasCode    string  `json:"alias_code"`
	CallCount    int64   `json:"call_count"`
	TotalTokens  int64   `json:"total_tokens"`
	CallSharePct float64 `json:"call_share_pct"`
}

type DailyRebateLeaderItem struct {
	Rank       int    `json:"rank"`
	MaskedName string `json:"masked_name"`
	CallCount  int64  `json:"call_count"`
}

type DailySettledRebateItem struct {
	SettleDate    string `json:"settle_date"`
	Rank          int    `json:"rank"`
	MaskedName    string `json:"masked_name"`
	CallCount     int64  `json:"call_count"`
	RebateRatePct int    `json:"rebate_rate_pct"`
}

type DailyRebateSummaryPayload struct {
	RebateRatePct   int                      `json:"rebate_rate_pct"`
	TodayDate       string                   `json:"today_date"`
	TodayLeaders    []DailyRebateLeaderItem  `json:"today_leaders"`
	LastSettledDate string                   `json:"last_settled_date"`
	SettledRecords  []DailySettledRebateItem `json:"settled_records"`
}

func maskLeaderboardSegment(rawSegment string) string {
	runes := []rune(strings.TrimSpace(rawSegment))
	if len(runes) <= 1 {
		return "✦***"
	}
	if len(runes) <= 3 {
		return string(runes[0]) + "***"
	}
	return string(runes[0]) + "***" + string(runes[len(runes)-1])
}

// MaskLeaderboardUsername irreversibly desensitizes a username with a fixed-length
// "***" mask so full handles and exact character counts never leave the server.
func MaskLeaderboardUsername(raw string) string {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "✦***"
	}
	if atIdx := strings.IndexByte(trimmed, '@'); atIdx > 0 {
		localPart := trimmed[:atIdx]
		domainPart := trimmed[atIdx+1:]
		dotIdx := strings.LastIndexByte(domainPart, '.')
		if dotIdx > 0 && dotIdx < len(domainPart)-1 {
			hostName := domainPart[:dotIdx]
			tld := domainPart[dotIdx:]
			return maskLeaderboardSegment(localPart) + "@" + maskLeaderboardSegment(hostName) + tld
		}
		return maskLeaderboardSegment(localPart) + "@***"
	}
	return maskLeaderboardSegment(trimmed)
}

func callLeaderboardDayStartUnix(t time.Time) (int64, int) {
	local := t.In(callLeaderboardLoc)
	start := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, callLeaderboardLoc)
	dayKey := local.Year()*10000 + int(local.Month())*100 + local.Day()
	return start.Unix(), dayKey
}

func formatDayKeyISO(dayKey int) string {
	if dayKey <= 0 {
		return ""
	}
	return fmt.Sprintf("%04d-%02d-%02d", dayKey/10000, (dayKey/100)%100, dayKey%100)
}

type callerAggRow struct {
	UserId      int    `gorm:"column:user_id"`
	MaxUsername string `gorm:"column:max_username"`
	CallCount   int64  `gorm:"column:call_count"`
	TotalTokens int64  `gorm:"column:total_tokens"`
}

func queryTopCallersInWindow(startUnix int64, endUnix int64, limit int) ([]callerAggRow, error) {
	if LOG_DB == nil {
		return nil, nil
	}
	tx := LOG_DB.Model(&Log{}).
		Select("user_id, MAX(username) AS max_username, COUNT(*) AS call_count, COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS total_tokens").
		Where("type = ? AND user_id > 0 AND created_at >= ? AND (quota > 0 OR prompt_tokens > 0 OR completion_tokens > 0) AND NOT EXISTS (SELECT 1 FROM empty_reply_refunds r WHERE r.log_id = logs.id)", LogTypeConsume, startUnix)
	if endUnix > 0 {
		tx = tx.Where("created_at < ?", endUnix)
	}
	var rows []callerAggRow
	err := tx.Group("user_id").
		Order("call_count DESC, total_tokens DESC, user_id ASC").
		Limit(limit).
		Scan(&rows).Error
	return rows, err
}

func resolveMaskedUsernames(rows []callerAggRow) map[int]string {
	result := make(map[int]string, len(rows))
	if len(rows) == 0 {
		return result
	}
	userIds := make([]int, 0, len(rows))
	for _, r := range rows {
		userIds = append(userIds, r.UserId)
	}
	nameById := make(map[int]string, len(rows))
	if DB != nil {
		var users []struct {
			Id          int
			Username    string
			DisplayName string
		}
		_ = DB.Model(&User{}).Select("id, username, display_name").Where("id IN ?", userIds).Scan(&users).Error
		for _, u := range users {
			chosen := strings.TrimSpace(u.DisplayName)
			if chosen == "" {
				chosen = strings.TrimSpace(u.Username)
			}
			if chosen != "" {
				nameById[u.Id] = chosen
			}
		}
	}
	for _, r := range rows {
		raw := nameById[r.UserId]
		if raw == "" {
			raw = r.MaxUsername
		}
		result[r.UserId] = MaskLeaderboardUsername(raw)
	}
	return result
}

func GetMaskedCallLeaderboard(period string) ([]MaskedCallerEntry, error) {
	now := time.Unix(common.GetTimestamp(), 0).In(callLeaderboardLoc)
	var startUnix int64
	switch strings.ToLower(strings.TrimSpace(period)) {
	case "today":
		startUnix, _ = callLeaderboardDayStartUnix(now)
	case "month":
		startUnix = now.AddDate(0, 0, -30).Unix()
	case "year":
		startUnix = now.AddDate(-1, 0, 0).Unix()
	default:
		startUnix = now.AddDate(0, 0, -7).Unix()
	}

	rows, err := queryTopCallersInWindow(startUnix, 0, callLeaderboardDefaultLimit)
	if err != nil {
		return nil, err
	}
	if len(rows) == 0 {
		return []MaskedCallerEntry{}, nil
	}

	maskedMap := resolveMaskedUsernames(rows)
	var totalCalls int64
	for _, r := range rows {
		totalCalls += r.CallCount
	}
	if totalCalls <= 0 {
		totalCalls = 1
	}

	entries := make([]MaskedCallerEntry, 0, len(rows))
	for idx, r := range rows {
		rank := idx + 1
		share := math.Round((float64(r.CallCount)*1000.0)/float64(totalCalls)) / 10.0
		entries = append(entries, MaskedCallerEntry{
			Rank:         rank,
			MaskedName:   maskedMap[r.UserId],
			AliasCode:    fmt.Sprintf("Caller #%02d", rank),
			CallCount:    r.CallCount,
			TotalTokens:  r.TotalTokens,
			CallSharePct: share,
		})
	}
	return entries, nil
}

func ensureDailyRebateLaunchDate(todayKey int) (int, error) {
	var opt Option
	err := DB.Where("key = ?", dailyRebateLaunchOptionKey).First(&opt).Error
	if err == nil {
		parsed, parseErr := strconv.Atoi(strings.TrimSpace(opt.Value))
		if parseErr == nil && parsed > 0 {
			return parsed, nil
		}
	}
	newOpt := Option{
		Key:   dailyRebateLaunchOptionKey,
		Value: strconv.Itoa(todayKey),
	}
	if createErr := DB.Clauses(clause.OnConflict{DoNothing: true}).Create(&newOpt).Error; createErr != nil {
		return todayKey, createErr
	}
	return todayKey, nil
}

// SettleYesterdayDailyCallRebateIfNeeded settles the previous UTC+8 calendar day's
// top-3 API callers, returning 5% of each winner's completed paid recharge quota
// from that same UTC+8 day back into their balance.
func SettleYesterdayDailyCallRebateIfNeeded() error {
	if !common.IsMasterNode || DB == nil || LOG_DB == nil {
		return nil
	}
	now := time.Unix(common.GetTimestamp(), 0).In(callLeaderboardLoc)
	todayStartUnix, todayKey := callLeaderboardDayStartUnix(now)
	launchKey, err := ensureDailyRebateLaunchDate(todayKey)
	if err != nil {
		return err
	}

	yesterdayTime := time.Unix(todayStartUnix, 0).In(callLeaderboardLoc).AddDate(0, 0, -1)
	yesterdayStartUnix, yesterdayKey := callLeaderboardDayStartUnix(yesterdayTime)
	if yesterdayKey < launchKey {
		return nil
	}

	var existing int64
	if err := DB.Model(&DailyCallRebate{}).Where("settle_date = ?", yesterdayKey).Count(&existing).Error; err != nil || existing > 0 {
		return err
	}

	topRows, err := queryTopCallersInWindow(yesterdayStartUnix, todayStartUnix, 3)
	if err != nil {
		return err
	}
	maskedMap := resolveMaskedUsernames(topRows)

	var creditedWinners []DailyCallRebate
	err = DB.Transaction(func(tx *gorm.DB) error {
		var checkCount int64
		if err := tx.Model(&DailyCallRebate{}).Where("settle_date = ?", yesterdayKey).Count(&checkCount).Error; err != nil {
			return err
		}
		if checkCount > 0 {
			return nil
		}

		nowTs := common.GetTimestamp()
		if len(topRows) == 0 {
			sentinel := DailyCallRebate{
				SettleDate: yesterdayKey,
				Rank:       0,
				UserId:     0,
				CreatedAt:  nowTs,
			}
			return tx.Create(&sentinel).Error
		}

		allowedProviders := []string{
			PaymentProviderEpay,
			PaymentProviderStripe,
			PaymentProviderCreem,
			PaymentProviderWaffo,
			PaymentProviderWaffoPancake,
		}

		for idx, caller := range topRows {
			rank := idx + 1
			var topUps []TopUp
			if err := tx.Where(
				"user_id = ? AND status = ? AND payment_method <> ? AND payment_provider IN ? AND complete_time >= ? AND complete_time < ?",
				caller.UserId,
				common.TopUpStatusSuccess,
				PaymentMethodBalance,
				allowedProviders,
				yesterdayStartUnix,
				todayStartUnix,
			).Find(&topUps).Error; err != nil {
				return err
			}

			var rechargedQuota int64
			for i := range topUps {
				rechargedQuota += ComputePaidTopUpBaseQuota(&topUps[i])
			}

			rebateQuota := (rechargedQuota * DailyTop3RebateRatePct) / 100
			if rebateQuota > int64(common.MaxWalletQuota) {
				rebateQuota = int64(common.MaxWalletQuota)
			}
			if rebateQuota > 0 {
				if creditErr := creditTopUpQuota(tx, caller.UserId, int(rebateQuota), nil); creditErr != nil {
					common.SysError(common.LogText("daily top-3 rebate credit skipped for user %d: %s", caller.UserId, creditErr.Error()))
					rebateQuota = 0
				}
			}

			rec := DailyCallRebate{
				SettleDate:     yesterdayKey,
				Rank:           rank,
				UserId:         caller.UserId,
				MaskedName:     maskedMap[caller.UserId],
				CallCount:      caller.CallCount,
				RechargedQuota: rechargedQuota,
				RebateQuota:    rebateQuota,
				CreatedAt:      nowTs,
			}
			if err := tx.Create(&rec).Error; err != nil {
				return err
			}
			if rebateQuota > 0 {
				creditedWinners = append(creditedWinners, rec)
			}
		}
		return nil
	})
	if err != nil {
		return err
	}

	for _, w := range creditedWinners {
		syncCreditUserQuotaCache(w.UserId, int(w.RebateQuota), common.LogText("daily top-3 call rebate"))
		RecordLog(w.UserId, LogTypeSystem, common.NewMessage("Daily TOP {{rank}} API call recharge rebate (+5%): {{quota}}", map[string]any{
			"rank":  w.Rank,
			"quota": logger.FormatQuota(int(w.RebateQuota)),
		}))
	}
	return nil
}

func StartDailyCallRebateWorker() {
	if !common.IsMasterNode {
		return
	}
	go func() {
		time.Sleep(15 * time.Second)
		if err := SettleYesterdayDailyCallRebateIfNeeded(); err != nil {
			common.SysError(common.LogText("daily call rebate initial check failed: %s", err.Error()))
		}
		ticker := time.NewTicker(time.Minute)
		defer ticker.Stop()
		for range ticker.C {
			if err := SettleYesterdayDailyCallRebateIfNeeded(); err != nil {
				common.SysError(common.LogText("daily call rebate settlement failed: %s", err.Error()))
			}
		}
	}()
}

func GetDailyRebateSummary() (*DailyRebateSummaryPayload, error) {
	now := time.Unix(common.GetTimestamp(), 0).In(callLeaderboardLoc)
	todayStartUnix, todayKey := callLeaderboardDayStartUnix(now)

	todayRows, err := queryTopCallersInWindow(todayStartUnix, 0, 3)
	if err != nil {
		return nil, err
	}
	todayMasked := resolveMaskedUsernames(todayRows)
	leaders := make([]DailyRebateLeaderItem, 0, len(todayRows))
	for idx, r := range todayRows {
		leaders = append(leaders, DailyRebateLeaderItem{
			Rank:       idx + 1,
			MaskedName: todayMasked[r.UserId],
			CallCount:  r.CallCount,
		})
	}

	summary := &DailyRebateSummaryPayload{
		RebateRatePct:  DailyTop3RebateRatePct,
		TodayDate:      formatDayKeyISO(todayKey),
		TodayLeaders:   leaders,
		SettledRecords: []DailySettledRebateItem{},
	}

	if DB == nil {
		return summary, nil
	}

	var latest DailyCallRebate
	if err := DB.Where("rank > 0").Order("settle_date DESC, rank ASC").First(&latest).Error; err == nil && latest.SettleDate > 0 {
		summary.LastSettledDate = formatDayKeyISO(latest.SettleDate)
		var records []DailyCallRebate
		if err := DB.Where("settle_date = ? AND rank > 0", latest.SettleDate).Order("rank ASC").Find(&records).Error; err == nil {
			for _, rec := range records {
				summary.SettledRecords = append(summary.SettledRecords, DailySettledRebateItem{
					SettleDate:    summary.LastSettledDate,
					Rank:          rec.Rank,
					MaskedName:    rec.MaskedName,
					CallCount:     rec.CallCount,
					RebateRatePct: DailyTop3RebateRatePct,
				})
			}
		}
	}

	return summary, nil
}
