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
import type {
  DrawCount,
  LuckyTierConfig,
  LuckyTierId,
  PityState,
  RolledCardResult,
} from './types'

export const MINOR_PITY_THRESHOLD = 10
export const MAJOR_PITY_THRESHOLD = 30

/**
 * 8-tier Spring Festival balance gacha table:
 * - Low tiers (0.01 + 0.02 RMB): 45% + 30% = 75% combined weight.
 * - Mid & High tiers (0.3 + 0.5 + 0.8 + 1.0 + 3.0 + 5.0 RMB):
 *   11.8% + 6.8% + 3.5% + 1.9% + 0.8% + 0.2% = 25% combined weight.
 * Total weight = 100%.
 *
 * Dual Pity Guarantees:
 * - Cumulative 10 pulls without >= 3 RMB guarantees 3.0 RMB (小保底).
 * - Cumulative 30 pulls without 5.0 RMB guarantees 5.0 RMB (大保底, overrides 10-pull minor pity at pull #30).
 */
export const LUCKY_TIERS: readonly LuckyTierConfig[] = [
  {
    id: '0.01',
    rank: 1,
    amount: 0.01,
    amountLabel: '0.01',
    sealText: '沾喜',
    rarityTag: '平签',
    rarityTitle: '积微成著',
    cardName: '瑞雪压枝',
    cardSubtitle: 'AUSPICIOUS SNOWFLAKE',
    verse: '瑞雪轻落书斋檐，积微成著，新岁点滴皆有回甘。',
    probability: 45,
    accentHex: '#9fb4c7',
    secondaryHex: '#e8e2d2',
    glowRgb: '159, 180, 199',
    secondaryGlowRgb: '232, 226, 210',
    particlePalette: ['#9fb4c7', '#e8e2d2', '#f0d8a8', '#ffffff'],
    burstParticles: 46,
    shockwaveRings: 1,
    godRayCount: 6,
    fireworkSalvos: 1,
    isHighRarity: false,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '0.02',
    rank: 2,
    amount: 0.02,
    amountLabel: '0.02',
    sealText: '添香',
    rarityTag: '小吉',
    rarityTitle: '辞旧迎新',
    cardName: '爆竹迎新',
    cardSubtitle: 'FESTIVE FIRECRACKER',
    verse: '竹声脆响辞旧岁，红纸添香，开门先迎一缕春风。',
    probability: 30,
    accentHex: '#e58b68',
    secondaryHex: '#f6d9b8',
    glowRgb: '229, 139, 104',
    secondaryGlowRgb: '246, 217, 184',
    particlePalette: ['#e58b68', '#f6d9b8', '#f2be7e', '#fff4e4'],
    burstParticles: 58,
    shockwaveRings: 1,
    godRayCount: 6,
    fireworkSalvos: 1,
    isHighRarity: false,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '0.3',
    rank: 3,
    amount: 0.3,
    amountLabel: '0.3',
    sealText: '迎春',
    rarityTag: '初吉',
    rarityTitle: '春风入卷',
    cardName: '红梅报春',
    cardSubtitle: 'CRIMSON PLUM BLOSSOM',
    verse: '疏影横斜暗香浮动，新春落笔第一行便逢好景。',
    probability: 11.8,
    accentHex: '#63d2a3',
    secondaryHex: '#f5dfa2',
    glowRgb: '99, 210, 163',
    secondaryGlowRgb: '245, 223, 162',
    particlePalette: ['#63d2a3', '#f5dfa2', '#ff8e7a', '#fff6dc'],
    burstParticles: 82,
    shockwaveRings: 2,
    godRayCount: 8,
    fireworkSalvos: 2,
    isHighRarity: false,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '0.5',
    rank: 4,
    amount: 0.5,
    amountLabel: '0.5',
    sealText: '如意',
    rarityTag: '中吉',
    rarityTitle: '岁岁顺遂',
    cardName: '金桔如意',
    cardSubtitle: 'GILDED RUYI & KUMQUAT',
    verse: '如意云纹映暖灯，围炉煮茶，字里行间皆顺遂。',
    probability: 6.8,
    accentHex: '#f0ab44',
    secondaryHex: '#ffe5a3',
    glowRgb: '240, 171, 68',
    secondaryGlowRgb: '255, 229, 163',
    particlePalette: ['#f0ab44', '#ffe5a3', '#ff6f4c', '#fff7dc'],
    burstParticles: 104,
    shockwaveRings: 2,
    godRayCount: 10,
    fireworkSalvos: 2,
    isHighRarity: false,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '0.8',
    rank: 5,
    amount: 0.8,
    amountLabel: '0.8',
    sealText: '吉庆',
    rarityTag: '上吉 SR',
    rarityTitle: '华灯溢彩',
    cardName: '琉璃宫灯',
    cardSubtitle: 'IMPERIAL PALACE LANTERN',
    verse: '千门万户悬灯彩，流光溢卷，妙思如春泉不绝。',
    probability: 3.5,
    accentHex: '#f4648a',
    secondaryHex: '#ffe18c',
    glowRgb: '244, 100, 138',
    secondaryGlowRgb: '255, 225, 140',
    particlePalette: ['#f4648a', '#ffe18c', '#ff9ebb', '#ffd15c', '#fff6e0'],
    burstParticles: 132,
    shockwaveRings: 3,
    godRayCount: 12,
    fireworkSalvos: 3,
    isHighRarity: false,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '1',
    rank: 6,
    amount: 1,
    amountLabel: '1.0',
    sealText: '招财',
    rarityTag: '大吉 SSR',
    rarityTitle: '招财进宝',
    cardName: '锦鲤跃金',
    cardSubtitle: 'GOLDEN KOI & YUANBAO',
    verse: '锦鲤戏浪化金鳞，吉星高照，新岁文思与财运双丰！',
    probability: 1.9,
    accentHex: '#ff4a3a',
    secondaryHex: '#ffe37d',
    glowRgb: '255, 74, 58',
    secondaryGlowRgb: '255, 227, 125',
    particlePalette: ['#ff4a3a', '#ffe37d', '#ffb347', '#fff5cc', '#ff7b72'],
    burstParticles: 168,
    shockwaveRings: 3,
    godRayCount: 14,
    fireworkSalvos: 4,
    isHighRarity: true,
    isCelestial: false,
    isSupreme: false,
  },
  {
    id: '3',
    rank: 7,
    amount: 3,
    amountLabel: '3.0',
    sealText: '鸿运',
    rarityTag: '天官赐福 UR',
    rarityTitle: '十抽小保底',
    cardName: '瑞狮献瑞',
    cardSubtitle: 'CELESTIAL AWAKENING LION',
    verse: '金狮踏云开锦绣，万象更新，十抽瑞气必奉三元贺礼！',
    probability: 0.8,
    accentHex: '#ffd84f',
    secondaryHex: '#ff4436',
    glowRgb: '255, 216, 79',
    secondaryGlowRgb: '255, 68, 54',
    particlePalette: [
      '#ffd84f',
      '#fff5bd',
      '#ff4436',
      '#ff944d',
      '#68efb8',
      '#ffffff',
    ],
    burstParticles: 216,
    shockwaveRings: 4,
    godRayCount: 18,
    fireworkSalvos: 6,
    isHighRarity: true,
    isCelestial: true,
    isSupreme: false,
  },
  {
    id: '5',
    rank: 8,
    amount: 5,
    amountLabel: '5.0',
    sealText: '魁元',
    rarityTag: '至尊神签 SP',
    rarityTitle: '三十抽大保底',
    cardName: '紫微龙腾',
    cardSubtitle: 'IMPERIAL SOARING DRAGON',
    verse: '紫微星动金龙捧日，岁首头彩降临，五元至尊洪福齐天！',
    probability: 0.2,
    accentHex: '#ffe46b',
    secondaryHex: '#e86bff',
    glowRgb: '255, 224, 102',
    secondaryGlowRgb: '232, 107, 255',
    particlePalette: [
      '#ffe46b',
      '#ffffff',
      '#ff4838',
      '#e86bff',
      '#66f7cc',
      '#ffb340',
    ],
    burstParticles: 265,
    shockwaveRings: 5,
    godRayCount: 22,
    fireworkSalvos: 8,
    isHighRarity: true,
    isCelestial: true,
    isSupreme: true,
  },
] as const

export const LUCKY_TIER_MAP: Record<LuckyTierId, LuckyTierConfig> = {
  '0.01': LUCKY_TIERS[0],
  '0.02': LUCKY_TIERS[1],
  '0.3': LUCKY_TIERS[2],
  '0.5': LUCKY_TIERS[3],
  '0.8': LUCKY_TIERS[4],
  '1': LUCKY_TIERS[5],
  '3': LUCKY_TIERS[6],
  '5': LUCKY_TIERS[7],
}

export function rollWeightedTier(rng: () => number = Math.random): LuckyTierConfig {
  const totalWeight = LUCKY_TIERS.reduce(
    (sum, item) => sum + item.probability,
    0
  )
  let threshold = rng() * totalWeight
  for (const tier of LUCKY_TIERS) {
    threshold -= tier.probability
    if (threshold <= 0) {
      return tier
    }
  }
  return LUCKY_TIERS[0]
}

/**
 * Evaluates a single pull against the 10-pull Minor Pity (3 RMB) and 30-pull Major Pity (5 RMB):
 * - Major Pity (pull #30 without 5 RMB) takes priority and awards 5.0 RMB, resetting both counters.
 * - Minor Pity (pull #10 without >= 3 RMB) awards 3.0 RMB, resetting minorCount while incrementing majorCount.
 * - Naturally rolling 5.0 RMB resets both counters; naturally rolling 3.0 RMB resets minorCount.
 */
export function rollSingleWithPity(
  currentPity: PityState,
  rng: () => number = Math.random
): { result: RolledCardResult; nextPity: PityState } {
  const nextMinor = currentPity.minorCount + 1
  const nextMajor = currentPity.majorCount + 1

  if (nextMajor >= MAJOR_PITY_THRESHOLD) {
    return {
      result: { tier: LUCKY_TIER_MAP['5'], pityTriggered: 'major' },
      nextPity: { minorCount: 0, majorCount: 0 },
    }
  }

  if (nextMinor >= MINOR_PITY_THRESHOLD) {
    return {
      result: { tier: LUCKY_TIER_MAP['3'], pityTriggered: 'minor' },
      nextPity: { minorCount: 0, majorCount: nextMajor },
    }
  }

  const rolled = rollWeightedTier(rng)
  if (rolled.id === '5') {
    return {
      result: { tier: rolled, pityTriggered: null },
      nextPity: { minorCount: 0, majorCount: 0 },
    }
  }
  if (rolled.id === '3') {
    return {
      result: { tier: rolled, pityTriggered: null },
      nextPity: { minorCount: 0, majorCount: nextMajor },
    }
  }

  return {
    result: { tier: rolled, pityTriggered: null },
    nextPity: { minorCount: nextMinor, majorCount: nextMajor },
  }
}

export function rollBatchWithPity(
  count: DrawCount,
  currentPity: PityState,
  forceMode: LuckyTierId | 'random' = 'random',
  rng: () => number = Math.random
): { results: RolledCardResult[]; nextPity: PityState } {
  if (forceMode !== 'random' && count === 1) {
    const forced = LUCKY_TIER_MAP[forceMode]
    const nextMajor = forced.id === '5' ? 0 : currentPity.majorCount + 1
    const nextMinor =
      forced.id === '5' || forced.id === '3' ? 0 : currentPity.minorCount + 1
    return {
      results: [{ tier: forced, pityTriggered: null }],
      nextPity: { minorCount: nextMinor, majorCount: nextMajor },
    }
  }

  let pityCursor = { ...currentPity }
  const results: RolledCardResult[] = []
  for (let i = 0; i < count; i++) {
    const step = rollSingleWithPity(pityCursor, rng)
    results.push(step.result)
    pityCursor = step.nextPity
  }

  if (
    forceMode !== 'random' &&
    !results.some((item) => item.tier.id === forceMode)
  ) {
    const forced = LUCKY_TIER_MAP[forceMode]
    const candidateIdx = results.findIndex((item) => item.pityTriggered === null)
    const replaceIdx = candidateIdx === -1 ? 0 : candidateIdx
    results[replaceIdx] = { tier: forced, pityTriggered: null }
    if (forced.id === '5') {
      pityCursor = { minorCount: 0, majorCount: 0 }
    } else if (forced.id === '3') {
      pityCursor = { ...pityCursor, minorCount: 0 }
    }
  }

  return { results, nextPity: pityCursor }
}

export function getHighestRarityTier(
  tiers: readonly LuckyTierConfig[]
): LuckyTierConfig {
  let best = tiers[0] ?? LUCKY_TIERS[0]
  for (const item of tiers) {
    if (item.rank > best.rank) {
      best = item
    }
  }
  return best
}
