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
import { maskLeaderboardUsername } from '../lib/mask-username'
import type { RankingPeriod } from '../types'

export type CallSortMetric = 'calls' | 'tokens' | 'cache'

export interface UserCallRankingEntry {
  id: string
  maskedName: string
  pseudonymCode: string
  honorificKey: string
  favoriteClient: string
  callCount: number
  totalTokens: number
  cacheHitPct: number
}

interface SeedCallerRecord {
  id: string
  rawHandle: string
  pseudonymCode: string
  honorificKey: string
  favoriteClient: string
  weeklyCalls: number
  weeklyTokens: number
  cacheHitPct: number
}

const SEED_CALLERS: readonly SeedCallerRecord[] = [
  {
    id: 'caller-01',
    rawHandle: '夜雨听澜客',
    pseudonymCode: '绛阙执笔 #01',
    honorificKey: 'Grand Scroll Master',
    favoriteClient: 'Claude 4.5 · SillyTavern',
    weeklyCalls: 48620,
    weeklyTokens: 194500000,
    cacheHitPct: 87.4,
  },
  {
    id: 'caller-02',
    rawHandle: 'furryluna_story',
    pseudonymCode: '流金词客 #02',
    honorificKey: 'Lantern Chronicler',
    favoriteClient: 'Claude 4.5 · RisuAI',
    weeklyCalls: 41280,
    weeklyTokens: 168200000,
    cacheHitPct: 84.9,
  },
  {
    id: 'caller-03',
    rawHandle: '沈清秋',
    pseudonymCode: '华灯雅士 #03',
    honorificKey: 'Plum Ink Poet',
    favoriteClient: 'Gemini 2.5 Pro · SillyTavern',
    weeklyCalls: 36950,
    weeklyTokens: 152800000,
    cacheHitPct: 82.6,
  },
  {
    id: 'caller-04',
    rawHandle: '疑问小猫',
    pseudonymCode: '守岁书客 #04',
    honorificKey: 'Hearth Keeper',
    favoriteClient: 'Claude Opus 4 · SillyTavern',
    weeklyCalls: 31490,
    weeklyTokens: 129400000,
    cacheHitPct: 88.2,
  },
  {
    id: 'caller-05',
    rawHandle: 'velvet_quill@proton.me',
    pseudonymCode: '宣纸墨客 #05',
    honorificKey: 'Cache Virtuoso',
    favoriteClient: 'DeepSeek V3 · Cherry Studio',
    weeklyCalls: 27840,
    weeklyTokens: 114600000,
    cacheHitPct: 79.5,
  },
  {
    id: 'caller-06',
    rawHandle: '林深',
    pseudonymCode: '春风词人 #06',
    honorificKey: 'Night Watch Scribe',
    favoriteClient: 'Claude 4.5 · SillyTavern',
    weeklyCalls: 24310,
    weeklyTokens: 98700000,
    cacheHitPct: 85.1,
  },
  {
    id: 'caller-07',
    rawHandle: 'astrolabe_weaver',
    pseudonymCode: '星盘画师 #07',
    honorificKey: 'Starlight Weaver',
    favoriteClient: 'Gemini 2.5 Pro · RisuAI',
    weeklyCalls: 21560,
    weeklyTokens: 89300000,
    cacheHitPct: 81.3,
  },
  {
    id: 'caller-08',
    rawHandle: '白玉镇纸',
    pseudonymCode: '玉堂书生 #08',
    honorificKey: 'Jade Scroll Reader',
    favoriteClient: 'Claude 4.5 · Playground',
    weeklyCalls: 18920,
    weeklyTokens: 76400000,
    cacheHitPct: 83.8,
  },
  {
    id: 'caller-09',
    rawHandle: '喵',
    pseudonymCode: '隐名灵猫 #09',
    honorificKey: 'Silent Archivist',
    favoriteClient: 'Grok 3 · OpenAI SDK',
    weeklyCalls: 16480,
    weeklyTokens: 64100000,
    cacheHitPct: 76.9,
  },
  {
    id: 'caller-10',
    rawHandle: '13890126688',
    pseudonymCode: '灯市游侠 #10',
    honorificKey: 'Lantern Wanderer',
    favoriteClient: 'Qwen Max · Cherry Studio',
    weeklyCalls: 14250,
    weeklyTokens: 55800000,
    cacheHitPct: 78.4,
  },
]

const PERIOD_MULTIPLIERS: Record<RankingPeriod, number> = {
  today: 0.18,
  week: 1,
  month: 3.85,
  year: 19.4,
}

export function getMaskedCallLeaderboard(
  period: RankingPeriod,
  sortBy: CallSortMetric
): UserCallRankingEntry[] {
  const factor = PERIOD_MULTIPLIERS[period]
  const entries: UserCallRankingEntry[] = SEED_CALLERS.map((seed) => ({
    id: seed.id,
    maskedName: maskLeaderboardUsername(seed.rawHandle),
    pseudonymCode: seed.pseudonymCode,
    honorificKey: seed.honorificKey,
    favoriteClient: seed.favoriteClient,
    callCount: Math.max(1, Math.round(seed.weeklyCalls * factor)),
    totalTokens: Math.max(1000, Math.round(seed.weeklyTokens * factor)),
    cacheHitPct: seed.cacheHitPct,
  }))

  entries.sort((a, b) => {
    if (sortBy === 'tokens') {
      return b.totalTokens - a.totalTokens
    }
    if (sortBy === 'cache') {
      return b.cacheHitPct - a.cacheHitPct
    }
    return b.callCount - a.callCount
  })

  return entries
}
