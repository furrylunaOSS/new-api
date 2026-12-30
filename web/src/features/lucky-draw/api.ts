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
import { api } from '@/lib/api'

import { LUCKY_TIERS } from './constants'
import type { DrawCount, LuckyTier, PityTriggerKind } from './types'

export interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
}

export const QUOTA_PER_UNIT_DEFAULT = 500_000

export interface ServerLotteryPrizeItem {
  amount: number
  probability: number
}

export interface ServerLotteryRecentDraw {
  id: number
  user_id: number
  quota_awarded: number
  created_at: number
}

export interface ServerLotteryStatus {
  enabled: boolean
  bound: boolean
  spend_threshold_quota: number
  topup_threshold_quota: number
  token_threshold: number
  daily_call_threshold: number
  spend_progress_quota: number
  topup_progress_quota: number
  token_progress: number
  daily_calls: number
  daily_call_completed: boolean
  available_tickets: number
  minor_pity_count?: number
  major_pity_count?: number
  prize_items: ServerLotteryPrizeItem[]
  recent_draws: ServerLotteryRecentDraw[]
}

export interface ServerSingleDrawOutcome {
  quota_awarded: number
  pity_triggered?: PityTriggerKind
}

export interface ServerLotteryDrawResult {
  quota_awarded: number
  available_tickets: number
  created_at: number
  minor_pity_count?: number
  major_pity_count?: number
  draws?: ServerSingleDrawOutcome[]
}

export async function fetchUserLotteryStatus(): Promise<
  ApiEnvelope<ServerLotteryStatus>
> {
  const { data } =
    await api.get<ApiEnvelope<ServerLotteryStatus>>('/api/user/lottery')
  return data
}

export async function drawUserLotteryBatch(
  count: DrawCount
): Promise<ApiEnvelope<ServerLotteryDrawResult>> {
  const { data } = await api.post<ApiEnvelope<ServerLotteryDrawResult>>(
    '/api/user/lottery/draw',
    { count }
  )
  return data
}

export function formatAmountLabelFromUnit(unitAmount: number): string {
  if (unitAmount >= 1) {
    const fixed1 = unitAmount.toFixed(1)
    if (Math.abs(unitAmount - Number(fixed1)) < 0.001) {
      return fixed1
    }
    return unitAmount.toFixed(2)
  }
  if (unitAmount >= 0.1) {
    const fixed1 = unitAmount.toFixed(1)
    if (Math.abs(unitAmount - Number(fixed1)) < 0.001) {
      return fixed1
    }
  }
  return unitAmount.toFixed(2)
}

/**
 * Maps a server-awarded raw quota integer (e.g. 5000 = ¥0.01, 2500000 = ¥5.0)
 * to the matching Spring Festival LuckyTier visual definition. If the server
 * awards a custom amount configured by an admin, adapts the closest visual tier
 * with the exact server-awarded amount so the displayed figure is always exact.
 */
export function mapQuotaToLuckyTier(
  quotaAwarded: number,
  quotaPerUnit: number = QUOTA_PER_UNIT_DEFAULT
): LuckyTier {
  const safeDivisor = quotaPerUnit > 0 ? quotaPerUnit : QUOTA_PER_UNIT_DEFAULT
  const unitAmount = Number((quotaAwarded / safeDivisor).toFixed(4))

  let closest = LUCKY_TIERS[0]
  let smallestDiff = Math.abs(unitAmount - closest.amount)

  for (const tier of LUCKY_TIERS) {
    const diff = Math.abs(unitAmount - tier.amount)
    if (diff < smallestDiff) {
      smallestDiff = diff
      closest = tier
    }
  }

  if (smallestDiff < 0.001) {
    return closest
  }

  return {
    ...closest,
    amount: unitAmount,
    amountLabel: formatAmountLabelFromUnit(unitAmount),
  }
}
