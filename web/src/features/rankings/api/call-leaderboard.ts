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

import type { RankingPeriod } from '../types'

interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
}

export type CallSortMetric = 'calls' | 'tokens'

export interface UserCallRankingEntry {
  rank: number
  masked_name: string
  alias_code: string
  call_count: number
  total_tokens: number
  call_share_pct: number
}

export interface DailyRebateLeader {
  rank: number
  masked_name: string
  call_count: number
}

export interface DailySettledRebateRecord {
  settle_date: string
  rank: number
  masked_name: string
  call_count: number
  rebate_rate_pct: number
}

export interface DailyRebateSummary {
  rebate_rate_pct: number
  today_date: string
  today_leaders: DailyRebateLeader[]
  last_settled_date: string
  settled_records: DailySettledRebateRecord[]
}

export async function fetchMaskedCallLeaderboard(
  period: RankingPeriod
): Promise<UserCallRankingEntry[]> {
  const { data: res } = await api.get<ApiEnvelope<UserCallRankingEntry[]>>(
    `/api/rankings/callers?period=${encodeURIComponent(period)}`
  )
  if (res?.success && Array.isArray(res.data)) {
    return res.data
  }
  return []
}

export async function fetchDailyRebateSummary(): Promise<DailyRebateSummary> {
  const { data: res } = await api.get<ApiEnvelope<DailyRebateSummary>>(
    '/api/rankings/daily-rebate'
  )
  if (res?.success && res.data) {
    return res.data
  }
  return {
    rebate_rate_pct: 5,
    today_date: '',
    today_leaders: [],
    last_settled_date: '',
    settled_records: [],
  }
}
