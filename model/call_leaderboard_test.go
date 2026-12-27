package model

import (
	"testing"
	"time"

	"github.com/QuantumNous/new-api/common"
)

func TestMaskLeaderboardUsername(t *testing.T) {
	cases := []struct {
		raw  string
		want string
	}{
		{"", "✦***"},
		{"喵", "✦***"},
		{"林深", "林***"},
		{"沈清秋", "沈***"},
		{"疑问小猫", "疑***猫"},
		{"夜雨听澜客", "夜***客"},
		{"furryluna_story", "f***y"},
		{"velvet_quill@proton.me", "v***l@p***n.me"},
	}
	for _, tc := range cases {
		got := MaskLeaderboardUsername(tc.raw)
		if got != tc.want {
			t.Fatalf("MaskLeaderboardUsername(%q) = %q, want %q", tc.raw, got, tc.want)
		}
	}
}

func TestComputePaidTopUpBaseQuotaStrictPaidOnly(t *testing.T) {
	// 1. Standard EPay recharge: ¥5 paid -> 2,500,000 quota
	epayNormal := &TopUp{
		UserId:          10,
		Amount:          5,
		Money:           5,
		PaymentMethod:   "alipay",
		PaymentProvider: PaymentProviderEpay,
		Status:          common.TopUpStatusSuccess,
	}
	if got := ComputePaidTopUpBaseQuota(epayNormal); got != 2_500_000 {
		t.Fatalf("expected 2500000 for ¥5 epay, got %d", got)
	}

	// 2. Discounted EPay recharge: 100 nominal units, ¥90 actually paid -> caps at ¥90 (45,000,000)
	epayDiscounted := &TopUp{
		UserId:          10,
		Amount:          100,
		Money:           90,
		PaymentMethod:   "wxpay",
		PaymentProvider: PaymentProviderEpay,
		Status:          common.TopUpStatusSuccess,
	}
	if got := ComputePaidTopUpBaseQuota(epayDiscounted); got != 45_000_000 {
		t.Fatalf("expected 45000000 for discounted ¥90 epay, got %d", got)
	}

	// 3. Balance-paid subscription row inserted into top_ups MUST return 0
	subBalance := &TopUp{
		UserId:          10,
		Amount:          0,
		Money:           20,
		PaymentMethod:   PaymentMethodBalance,
		PaymentProvider: "",
		Status:          common.TopUpStatusSuccess,
	}
	if got := ComputePaidTopUpBaseQuota(subBalance); got != 0 {
		t.Fatalf("expected 0 for balance-paid subscription, got %d", got)
	}

	// 4. Balance payment method even if provider were spoofed MUST return 0
	spoofBalance := &TopUp{
		UserId:          10,
		Amount:          10,
		Money:           10,
		PaymentMethod:   PaymentMethodBalance,
		PaymentProvider: PaymentProviderEpay,
		Status:          common.TopUpStatusSuccess,
	}
	if got := ComputePaidTopUpBaseQuota(spoofBalance); got != 0 {
		t.Fatalf("expected 0 for balance payment method, got %d", got)
	}

	// 5. Pending order MUST return 0
	pendingOrder := &TopUp{
		UserId:          10,
		Amount:          10,
		Money:           10,
		PaymentMethod:   "alipay",
		PaymentProvider: PaymentProviderEpay,
		Status:          common.TopUpStatusPending,
	}
	if got := ComputePaidTopUpBaseQuota(pendingOrder); got != 0 {
		t.Fatalf("expected 0 for pending order, got %d", got)
	}

	// 6. Creem stores raw quota directly in Amount (must NOT multiply by 500,000 again)
	creemOrder := &TopUp{
		UserId:          10,
		Amount:          2_500_000,
		Money:           5,
		PaymentMethod:   PaymentMethodCreem,
		PaymentProvider: PaymentProviderCreem,
		Status:          common.TopUpStatusSuccess,
	}
	if got := ComputePaidTopUpBaseQuota(creemOrder); got != 2_500_000 {
		t.Fatalf("expected 2500000 for Creem raw quota, got %d", got)
	}
}

func TestMakeupDateValidationAndTelescopicStreak(t *testing.T) {
	refNow := time.Date(2026, 12, 28, 10, 0, 0, 0, checkinLocation)

	if _, err := ValidateAndParseMakeupDate("2026-12-28", refNow); err == nil {
		t.Fatal("expected today to be rejected for makeup card")
	}
	if _, err := ValidateAndParseMakeupDate("2026-12-29", refNow); err == nil {
		t.Fatal("expected future date to be rejected for makeup card")
	}
	if _, err := ValidateAndParseMakeupDate("2026-11-30", refNow); err == nil {
		t.Fatal("expected previous month date to be rejected for makeup card")
	}
	if parsed, err := ValidateAndParseMakeupDate("2026-12-25", refNow); err != nil || parsed.Format("2006-01-02") != "2026-12-25" {
		t.Fatalf("expected valid past day in current month to succeed, err=%v", err)
	}

	if got := ComputeTelescopicStreakMilestones(3, 3, 7); got != 1 {
		t.Fatalf("bridging 3 + 1 + 3 days must yield 1 7-day milestone, got %d", got)
	}
	if got := ComputeTelescopicStreakMilestones(7, 0, 7); got != 0 {
		t.Fatalf("extending 7 -> 8 days must yield 0 new 7-day milestones, got %d", got)
	}
	if got := ComputeTelescopicStreakMilestones(7, 6, 7); got != 1 {
		t.Fatalf("bridging 7 + 1 + 6 = 14 days must yield 1 new 7-day milestone, got %d", got)
	}
}
