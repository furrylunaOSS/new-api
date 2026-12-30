package model

import (
	cryptorand "crypto/rand"
	"math"
	"math/big"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// MakeupCardTopUpThresholdQuota equals 5 RMB (5 * 500,000 = 2,500,000 quota).
// Every cumulative 5 RMB of actual cash-paid external wallet recharge grants 1 makeup check-in card.
const MakeupCardTopUpThresholdQuota int64 = 5 * 500_000

var checkinLocation = time.FixedZone("UTC+8", 8*3600)

func cryptoRandIntRange(minVal, maxVal int) (int, error) {
	if maxVal <= minVal {
		return minVal, nil
	}
	span := int64(maxVal - minVal + 1)
	n, err := cryptorand.Int(cryptorand.Reader, big.NewInt(span))
	if err != nil {
		return minVal, err
	}
	return minVal + int(n.Int64()), nil
}

func validateCheckinMonth(month string) string {
	trimmed := strings.TrimSpace(month)
	if len(trimmed) == 7 {
		if parsed, err := time.ParseInLocation("2006-01", trimmed, checkinLocation); err == nil && parsed.Format("2006-01") == trimmed {
			return trimmed
		}
	}
	return time.Unix(common.GetTimestamp(), 0).In(checkinLocation).Format("2006-01")
}

// ValidateAndParseMakeupDate enforces that makeup check-ins target a valid YYYY-MM-DD
// strictly before today and within the current UTC+8 calendar month.
func ValidateAndParseMakeupDate(dateStr string, now time.Time) (time.Time, error) {
	trimmed := strings.TrimSpace(dateStr)
	if len(trimmed) != 10 {
		return time.Time{}, common.NewMessage("Invalid makeup check-in date format")
	}
	localNow := now.In(checkinLocation)
	todayStart := time.Date(localNow.Year(), localNow.Month(), localNow.Day(), 0, 0, 0, 0, checkinLocation)
	monthStart := time.Date(localNow.Year(), localNow.Month(), 1, 0, 0, 0, 0, checkinLocation)

	parsed, err := time.ParseInLocation("2006-01-02", trimmed, checkinLocation)
	if err != nil || parsed.Format("2006-01-02") != trimmed {
		return time.Time{}, common.NewMessage("Invalid makeup check-in date format")
	}
	if parsed.Equal(todayStart) {
		return time.Time{}, common.NewMessage("Please use daily check-in for today instead of a makeup card")
	}
	if parsed.After(todayStart) {
		return time.Time{}, common.NewMessage("Cannot make up a future check-in date")
	}
	if parsed.Before(monthStart) {
		return time.Time{}, common.NewMessage("Makeup check-in is only available for missed days in the current month")
	}
	return parsed, nil
}

// ComputeTelescopicStreakMilestones returns how many new streak milestones (e.g. every 7 days)
// are newly completed when inserting 1 day between a contiguous left block and right block.
// Because floor((a+1+b)/k) - floor(a/k) - floor(b/k) telescopes identically across all insertion
// permutations, out-of-order makeup check-ins can neither miss nor double-claim streak bonuses.
func ComputeTelescopicStreakMilestones(leftStreak, rightStreak, streakDays int) int {
	if streakDays <= 0 {
		return 0
	}
	combined := (leftStreak + 1 + rightStreak) / streakDays
	previous := (leftStreak / streakDays) + (rightStreak / streakDays)
	if combined > previous {
		return combined - previous
	}
	return 0
}

type CheckinAccount struct {
	UserId             int   `json:"user_id" gorm:"primaryKey;autoIncrement:false"`
	TopupProgressQuota int64 `json:"topup_progress_quota" gorm:"not null;default:0"`
	MakeupCards        int64 `json:"makeup_cards" gorm:"not null;default:0"`
	TotalMakeupCards   int64 `json:"total_makeup_cards" gorm:"not null;default:0"`
	UpdatedAt          int64 `json:"updated_at" gorm:"bigint"`
}

func (CheckinAccount) TableName() string {
	return "checkin_accounts"
}

// IsEligiblePaidExternalTopUp returns true ONLY for completed external cash-gateway
// wallet recharges. It strictly excludes balance-paid subscription rows, pending/failed
// orders, empty providers, redemption codes, check-ins, lottery rewards, affiliate
// transfers, and rebates.
func IsEligiblePaidExternalTopUp(tu *TopUp) bool {
	if tu == nil || tu.UserId <= 0 {
		return false
	}
	if tu.Status != common.TopUpStatusSuccess {
		return false
	}
	if strings.EqualFold(strings.TrimSpace(tu.PaymentMethod), PaymentMethodBalance) {
		return false
	}
	provider := strings.ToLower(strings.TrimSpace(tu.PaymentProvider))
	switch provider {
	case PaymentProviderEpay,
		PaymentProviderStripe,
		PaymentProviderCreem,
		PaymentProviderWaffo,
		PaymentProviderWaffoPancake:
	default:
		return false
	}
	if tu.Money <= 0 || math.IsNaN(tu.Money) || math.IsInf(tu.Money, 0) {
		return false
	}
	if provider == PaymentProviderStripe {
		return tu.Amount >= 0
	}
	return tu.Amount > 0
}

// ComputePaidTopUpBaseQuota returns the actual cash-paid base quota of an eligible
// external top-up, excluding any promotional TopUpBonusRate gift quota and capping
// discounted Epay orders at actual paid cash (`min(Amount, Money) * QuotaPerUnit`).
func ComputePaidTopUpBaseQuota(tu *TopUp) int64 {
	if !IsEligiblePaidExternalTopUp(tu) {
		return 0
	}
	provider := strings.ToLower(strings.TrimSpace(tu.PaymentProvider))
	var quota float64
	switch provider {
	case PaymentProviderCreem:
		// Creem stores raw quota directly in tu.Amount (see RechargeCreem).
		quota = float64(tu.Amount)
	case PaymentProviderStripe:
		// Stripe stores system credit units in tu.Money (see Recharge).
		units := tu.Money
		if tu.Amount > 0 && float64(tu.Amount) < units {
			units = float64(tu.Amount)
		}
		quota = units * common.QuotaPerUnit
	default:
		paidUnits := math.Min(float64(tu.Amount), tu.Money)
		quota = paidUnits * common.QuotaPerUnit
	}
	if quota <= 0 || math.IsNaN(quota) || math.IsInf(quota, 0) {
		return 0
	}
	rounded := int64(math.Round(quota))
	if rounded > int64(common.MaxWalletQuota) {
		return int64(common.MaxWalletQuota)
	}
	return rounded
}

func ensureCheckinAccountTx(tx *gorm.DB, userId int) error {
	account := CheckinAccount{UserId: userId}
	return tx.Clauses(clause.OnConflict{DoNothing: true}).Create(&account).Error
}

func addMakeupCardTopUpProgressTx(tx *gorm.DB, topUp *TopUp) error {
	paidQuota := ComputePaidTopUpBaseQuota(topUp)
	if paidQuota <= 0 {
		return nil
	}
	if err := ensureCheckinAccountTx(tx, topUp.UserId); err != nil {
		return err
	}
	var account CheckinAccount
	if err := lockForUpdate(tx).Where("user_id = ?", topUp.UserId).First(&account).Error; err != nil {
		return err
	}

	const maxInt64 = int64(^uint64(0) >> 1)
	if paidQuota > maxInt64-account.TopupProgressQuota {
		account.TopupProgressQuota = maxInt64
	} else {
		account.TopupProgressQuota += paidQuota
	}

	earned := account.TopupProgressQuota / MakeupCardTopUpThresholdQuota
	account.TopupProgressQuota %= MakeupCardTopUpThresholdQuota
	if earned > 0 {
		remainingCap := max(int64(0), int64(common.MaxWalletQuota)-account.MakeupCards)
		if earned > remainingCap {
			earned = remainingCap
		}
		account.MakeupCards += earned
		account.TotalMakeupCards += earned
	}
	account.UpdatedAt = common.GetTimestamp()

	return tx.Model(&CheckinAccount{}).Where("user_id = ?", topUp.UserId).Updates(map[string]any{
		"topup_progress_quota": account.TopupProgressQuota,
		"makeup_cards":         account.MakeupCards,
		"total_makeup_cards":   account.TotalMakeupCards,
		"updated_at":           account.UpdatedAt,
	}).Error
}

func GetCheckinMakeupSummary(userId int) (int64, int64, error) {
	if DB == nil || userId <= 0 {
		return 0, 0, nil
	}
	var account CheckinAccount
	err := DB.Where("user_id = ?", userId).First(&account).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return 0, 0, nil
		}
		return 0, 0, err
	}
	return account.MakeupCards, account.TopupProgressQuota, nil
}
