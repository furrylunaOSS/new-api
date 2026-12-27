package model

import "testing"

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
