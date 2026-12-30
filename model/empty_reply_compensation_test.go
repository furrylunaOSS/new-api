package model

import "testing"

func TestIsEligibleEmptyReplyModel(t *testing.T) {
	eligibleChatModels := []string{
		"[按次1]gemini-3.8-flash",
		"deepseek-v4.1-flash",
		"gpt-6.3-astra",
		"[按次1]gemini-helium",
		"[ais]gemini-3-flash-preview",
		"claude-sonnet-5-5",
		"claude-opus-5-5",
		"gemini-4-carbon",
		"gemini-4-neon",
		"grok-4.6",
		"glm-5.3",
		"Qwen3.8-27B",
	}
	for _, m := range eligibleChatModels {
		if !IsEligibleEmptyReplyModel(m) {
			t.Fatalf("expected chat model %q to be eligible for empty-reply compensation", m)
		}
	}

	excludedNonChatModels := []string{
		"",
		"   ",
		"text-embedding-3-large",
		"bge-m3",
		"jina-reranker-v2-base-multilingual",
		"omni-moderation-latest",
		"dall-e-3",
		"flux-1.1-pro",
		"mj_imagine",
		"gpt-image-1",
		"whisper-1",
		"tts-1-hd",
		"suno-v4",
		"sora-2",
		"veo-3",
		"kling-v2",
	}
	for _, m := range excludedNonChatModels {
		if IsEligibleEmptyReplyModel(m) {
			t.Fatalf("expected non-chat model %q to be excluded from empty-reply compensation", m)
		}
	}
}
