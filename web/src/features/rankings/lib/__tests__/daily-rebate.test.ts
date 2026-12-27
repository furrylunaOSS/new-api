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
import { describe, expect, it } from 'vitest'

import {
  calculateDailyRebateQuota,
  formatCountdownHMS,
  getDailyRebatePercentLabel,
  getDailyRebateRate,
  getSecondsUntilUtc8Midnight,
} from '../daily-rebate'

describe('daily-rebate rules (uniform 5% for daily top 3 callers)', () => {
  it('returns exact 5% rates and labels for ranks 1, 2, 3 and 0/null otherwise', () => {
    expect(getDailyRebateRate(1)).toBe(0.05)
    expect(getDailyRebateRate(2)).toBe(0.05)
    expect(getDailyRebateRate(3)).toBe(0.05)
    expect(getDailyRebateRate(4)).toBe(0)
    expect(getDailyRebateRate(0)).toBe(0)

    expect(getDailyRebatePercentLabel(1)).toBe('5%')
    expect(getDailyRebatePercentLabel(2)).toBe('5%')
    expect(getDailyRebatePercentLabel(3)).toBe('5%')
    expect(getDailyRebatePercentLabel(4)).toBeNull()
  })

  it('calculates 5% recharge quota rebates accurately with 2-decimal rounding and guards invalid inputs', () => {
    expect(calculateDailyRebateQuota(100, 1)).toBe(5)
    expect(calculateDailyRebateQuota(100, 2)).toBe(5)
    expect(calculateDailyRebateQuota(100, 3)).toBe(5)

    expect(calculateDailyRebateQuota(500, 1)).toBe(25)
    expect(calculateDailyRebateQuota(500, 2)).toBe(25)
    expect(calculateDailyRebateQuota(500, 3)).toBe(25)

    expect(calculateDailyRebateQuota(33.33, 1)).toBe(1.67)
    expect(calculateDailyRebateQuota(100, 4)).toBe(0)
    expect(calculateDailyRebateQuota(0, 1)).toBe(0)
    expect(calculateDailyRebateQuota(-200, 1)).toBe(0)
    expect(calculateDailyRebateQuota(Number.NaN, 1)).toBe(0)
  })

  it('computes UTC+8 midnight countdown and formats HH:MM:SS reliably', () => {
    // 2026-02-17T15:00:00Z === 2026-02-17 23:00:00 UTC+8 -> 3600s until 24:00 UTC+8
    const oneHourBeforeUtc8Midnight = new Date('2026-02-17T15:00:00.000Z')
    expect(getSecondsUntilUtc8Midnight(oneHourBeforeUtc8Midnight)).toBe(3600)

    expect(formatCountdownHMS(3661)).toBe('01:01:01')
    expect(formatCountdownHMS(0)).toBe('00:00:00')
  })
})
