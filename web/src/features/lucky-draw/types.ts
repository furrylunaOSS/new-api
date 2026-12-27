/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
export type LuckyTierId =
  | '0.01'
  | '0.02'
  | '0.3'
  | '0.5'
  | '0.8'
  | '1'
  | '3'
  | '5'

export type DrawCount = 1 | 5 | 10

export type DrawPhase = 'idle' | 'summoning' | 'revealing' | 'revealed'

export type PityTriggerKind = 'minor' | 'major' | null

export interface LuckyTierConfig {
  id: LuckyTierId
  rank: number
  amount: number
  amountLabel: string
  sealText: string
  rarityTag: string
  rarityTitle: string
  cardName: string
  cardSubtitle: string
  verse: string
  probability: number
  accentHex: string
  secondaryHex: string
  glowRgb: string
  secondaryGlowRgb: string
  particlePalette: readonly string[]
  burstParticles: number
  shockwaveRings: number
  godRayCount: number
  fireworkSalvos: number
  isHighRarity: boolean
  isCelestial: boolean
  isSupreme: boolean
}

export interface PityState {
  /** Pulls since last >= 3 RMB (triggers 3 RMB guarantee on 10th pull). */
  minorCount: number
  /** Pulls since last 5 RMB (triggers 5 RMB guarantee on 30th pull). */
  majorCount: number
}

export interface RolledCardResult {
  tier: LuckyTierConfig
  pityTriggered: PityTriggerKind
}

export interface BatchCardEntry {
  slotId: string
  tier: LuckyTierConfig
  pityTriggered: PityTriggerKind
  revealed: boolean
}

export interface DrawHistoryItem {
  uid: string
  drawCount: DrawCount
  totalAmount: number
  topTier: LuckyTierConfig
  pityHits: readonly Exclude<PityTriggerKind, null>[]
  tierCounts: Readonly<Record<LuckyTierId, number>>
  timestamp: string
}
