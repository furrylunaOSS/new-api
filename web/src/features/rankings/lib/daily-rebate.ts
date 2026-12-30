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
export const DAILY_TOP_REBATE_RATES: Readonly<Record<1 | 2 | 3, number>> = {
  1: 0.05,
  2: 0.05,
  3: 0.05,
}

export function getDailyRebateRate(rank: number): number {
  if (rank === 1) {
    return DAILY_TOP_REBATE_RATES[1]
  }
  if (rank === 2) {
    return DAILY_TOP_REBATE_RATES[2]
  }
  if (rank === 3) {
    return DAILY_TOP_REBATE_RATES[3]
  }
  return 0
}

export function getDailyRebatePercentLabel(rank: number): string | null {
  const rate = getDailyRebateRate(rank)
  if (rate <= 0) {
    return null
  }
  return `${Math.round(rate * 100)}%`
}

/**
 * Calculates the quota rebate returned to daily top-3 callers:
 * - Ranks 1, 2, 3: 5% of recharged quota
 * - Rank >= 4 or invalid/non-positive amount: 0
 */
export function calculateDailyRebateQuota(
  rechargedAmount: number,
  rank: number
): number {
  if (!Number.isFinite(rechargedAmount) || rechargedAmount <= 0) {
    return 0
  }
  const rate = getDailyRebateRate(rank)
  if (rate <= 0) {
    return 0
  }
  return Number((rechargedAmount * rate).toFixed(2))
}

/**
 * Computes remaining seconds until 24:00 Beijing Time (UTC+8) daily settlement.
 */
export function getSecondsUntilUtc8Midnight(now: Date = new Date()): number {
  const utc8Ms = now.getTime() + 8 * 3600 * 1000
  const msInDay = 24 * 3600 * 1000
  const elapsedTodayMs = ((utc8Ms % msInDay) + msInDay) % msInDay
  const remainingSec = Math.ceil((msInDay - elapsedTodayMs) / 1000)
  return Math.max(1, Math.min(86400, remainingSec))
}

export function formatCountdownHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
