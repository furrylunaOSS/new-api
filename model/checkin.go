package model

import (
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/operation_setting"
	"gorm.io/gorm"
)

// Checkin 签到记录
type Checkin struct {
	Id           int    `json:"id" gorm:"primaryKey;autoIncrement"`
	UserId       int    `json:"user_id" gorm:"not null;uniqueIndex:idx_user_checkin_date"`
	CheckinDate  string `json:"checkin_date" gorm:"type:varchar(10);not null;uniqueIndex:idx_user_checkin_date"` // 格式: YYYY-MM-DD
	QuotaAwarded int    `json:"quota_awarded" gorm:"not null"`
	CreatedAt    int64  `json:"created_at" gorm:"bigint"`
}

// CheckinRecord 用于API返回的签到记录（不包含敏感字段）
type CheckinRecord struct {
	CheckinDate  string `json:"checkin_date"`
	QuotaAwarded int    `json:"quota_awarded"`
}

func (Checkin) TableName() string {
	return "checkins"
}

// GetUserCheckinRecords 获取用户在指定日期范围内的签到记录
func GetUserCheckinRecords(userId int, startDate, endDate string) ([]Checkin, error) {
	var records []Checkin
	err := DB.Where("user_id = ? AND checkin_date >= ? AND checkin_date <= ?",
		userId, startDate, endDate).
		Order("checkin_date DESC").
		Find(&records).Error
	return records, err
}

// HasCheckedInToday 检查用户今天是否已签到
func HasCheckedInToday(userId int) (bool, error) {
	today := time.Unix(common.GetTimestamp(), 0).In(checkinLocation).Format("2006-01-02")
	var count int64
	err := DB.Model(&Checkin{}).
		Where("user_id = ? AND checkin_date = ?", userId, today).
		Count(&count).Error
	return count > 0, err
}

// UserCheckin 执行用户签到
func UserCheckin(userId int) (*Checkin, error) {
	setting := operation_setting.GetCheckinSetting()
	if !setting.Enabled {
		return nil, common.NewMessage("Check-in feature is not enabled")
	}

	hasChecked, err := HasCheckedInToday(userId)
	if err != nil {
		return nil, err
	}
	if hasChecked {
		return nil, common.NewMessage("Already checked in today")
	}

	quotaAwarded, randErr := cryptoRandIntRange(setting.MinQuota, setting.MaxQuota)
	if randErr != nil {
		return nil, randErr
	}

	now := time.Unix(common.GetTimestamp(), 0).In(checkinLocation)
	today := now.Format("2006-01-02")
	checkin := &Checkin{
		UserId:       userId,
		CheckinDate:  today,
		QuotaAwarded: quotaAwarded,
		CreatedAt:    now.Unix(),
	}

	if common.UsingMainDatabase(common.DatabaseTypeSQLite) {
		return userCheckinWithoutTransaction(checkin, userId, quotaAwarded)
	}
	return userCheckinWithTransaction(checkin, userId, quotaAwarded)
}

func userCheckinWithTransaction(checkin *Checkin, userId int, quotaAwarded int) (*Checkin, error) {
	err := DB.Transaction(func(tx *gorm.DB) error {
		if err := ensureCheckinAccountTx(tx, userId); err != nil {
			return err
		}
		var account CheckinAccount
		if err := lockForUpdate(tx).Where("user_id = ?", userId).First(&account).Error; err != nil {
			return err
		}
		if err := tx.Create(checkin).Error; err != nil {
			return common.NewMessage("Check-in failed, please try again later")
		}
		if err := creditTopUpQuota(tx, userId, quotaAwarded, nil); err != nil {
			return common.NewMessage("Check-in failed: quota update error")
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	syncCreditUserQuotaCache(userId, quotaAwarded, common.LogText("daily checkin"))
	return checkin, nil
}

func userCheckinWithoutTransaction(checkin *Checkin, userId int, quotaAwarded int) (*Checkin, error) {
	if err := DB.Create(checkin).Error; err != nil {
		return nil, common.NewMessage("Check-in failed, please try again later")
	}
	if err := IncreaseUserQuota(userId, quotaAwarded, true); err != nil {
		DB.Delete(checkin)
		return nil, common.NewMessage("Check-in failed: quota update error")
	}
	return checkin, nil
}

// UserMakeupCheckin consumes 1 makeup check-in card to fill a missed day in the current month.
func UserMakeupCheckin(userId int, targetDateStr string) (*Checkin, int64, error) {
	setting := operation_setting.GetCheckinSetting()
	if !setting.Enabled {
		return nil, 0, common.NewMessage("Check-in feature is not enabled")
	}

	now := time.Unix(common.GetTimestamp(), 0).In(checkinLocation)
	parsedDate, dateErr := ValidateAndParseMakeupDate(targetDateStr, now)
	if dateErr != nil {
		return nil, 0, dateErr
	}
	normalizedDate := parsedDate.Format("2006-01-02")

	quotaAwarded, randErr := cryptoRandIntRange(setting.MinQuota, setting.MaxQuota)
	if randErr != nil {
		return nil, 0, randErr
	}

	checkin := &Checkin{
		UserId:       userId,
		CheckinDate:  normalizedDate,
		QuotaAwarded: quotaAwarded,
		CreatedAt:    now.Unix(),
	}

	var remainingCards int64
	err := DB.Transaction(func(tx *gorm.DB) error {
		if err := ensureCheckinAccountTx(tx, userId); err != nil {
			return err
		}
		var account CheckinAccount
		if err := lockForUpdate(tx).Where("user_id = ?", userId).First(&account).Error; err != nil {
			return err
		}
		if account.MakeupCards <= 0 {
			return common.NewMessage("No makeup check-in cards available (every ¥5 cumulative recharge grants 1 card)")
		}

		var existing int64
		if err := tx.Model(&Checkin{}).Where("user_id = ? AND checkin_date = ?", userId, normalizedDate).Count(&existing).Error; err != nil {
			return err
		}
		if existing > 0 {
			return common.NewMessage("Already checked in on this date")
		}

		if err := tx.Create(checkin).Error; err != nil {
			return common.NewMessage("Already checked in on this date")
		}

		if err := creditTopUpQuota(tx, userId, quotaAwarded, nil); err != nil {
			return err
		}

		account.MakeupCards--
		account.UpdatedAt = now.Unix()
		remainingCards = account.MakeupCards
		return tx.Model(&CheckinAccount{}).Where("user_id = ?", userId).Updates(map[string]any{
			"makeup_cards": account.MakeupCards,
			"updated_at":   account.UpdatedAt,
		}).Error
	})
	if err != nil {
		return nil, 0, err
	}

	syncCreditUserQuotaCache(userId, quotaAwarded, common.LogText("makeup checkin"))
	return checkin, remainingCards, nil
}

// GetUserCheckinStats 获取用户签到统计信息
func GetUserCheckinStats(userId int, month string) (map[string]any, error) {
	safeMonth := validateCheckinMonth(month)
	startDate := safeMonth + "-01"
	endDate := safeMonth + "-31"

	records, err := GetUserCheckinRecords(userId, startDate, endDate)
	if err != nil {
		return nil, err
	}

	checkinRecords := make([]CheckinRecord, len(records))
	for i, r := range records {
		checkinRecords[i] = CheckinRecord{
			CheckinDate:  r.CheckinDate,
			QuotaAwarded: r.QuotaAwarded,
		}
	}

	hasCheckedToday, _ := HasCheckedInToday(userId)

	var totalCheckins int64
	var totalQuota int64
	DB.Model(&Checkin{}).Where("user_id = ?", userId).Count(&totalCheckins)
	DB.Model(&Checkin{}).Where("user_id = ?", userId).Select("COALESCE(SUM(quota_awarded), 0)").Scan(&totalQuota)

	makeupCards, makeupProgress, _ := GetCheckinMakeupSummary(userId)

	return map[string]any{
		"total_quota":                  totalQuota,
		"total_checkins":               totalCheckins,
		"checkin_count":                len(records),
		"checked_in_today":             hasCheckedToday,
		"records":                      checkinRecords,
		"makeup_cards":                 makeupCards,
		"makeup_topup_progress_quota":  makeupProgress,
		"makeup_topup_threshold_quota": MakeupCardTopUpThresholdQuota,
	}, nil
}
