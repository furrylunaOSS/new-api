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
  getHighestRarityTier,
  LUCKY_TIER_MAP,
  LUCKY_TIERS,
  rollBatchWithPity,
  rollSingleWithPity,
} from '../constants'

describe('Spring Festival 8-tier gacha & dual pity invariants', () => {
  it('allocates exactly 75% combined weight to 0.01 and 0.02 RMB tiers and 100% total across 8 tiers', () => {
    const totalWeight = Number(
      LUCKY_TIERS.reduce((sum, tier) => sum + tier.probability, 0).toFixed(4)
    )
    const lowTierWeight =
      LUCKY_TIER_MAP['0.01'].probability + LUCKY_TIER_MAP['0.02'].probability

    expect(LUCKY_TIERS.map((t) => t.amount)).toEqual([
      0.01, 0.02, 0.3, 0.5, 0.8, 1, 3, 5,
    ])
    expect(lowTierWeight).toBe(75)
    expect(totalWeight).toBe(100)
  })

  it('guarantees 3.0 RMB minor pity at pull #10 and 5.0 RMB major pity at pull #30 across three 10-pulls', () => {
    const alwaysLowestRng = () => 0.1

    const pull1to10 = rollBatchWithPity(
      10,
      { minorCount: 0, majorCount: 0 },
      'random',
      alwaysLowestRng
    )
    expect(pull1to10.results[9].tier.amount).toBe(3)
    expect(pull1to10.results[9].pityTriggered).toBe('minor')
    expect(pull1to10.nextPity).toEqual({ minorCount: 0, majorCount: 10 })

    const pull11to20 = rollBatchWithPity(
      10,
      pull1to10.nextPity,
      'random',
      alwaysLowestRng
    )
    expect(pull11to20.results[9].tier.amount).toBe(3)
    expect(pull11to20.results[9].pityTriggered).toBe('minor')
    expect(pull11to20.nextPity).toEqual({ minorCount: 0, majorCount: 20 })

    const pull21to30 = rollBatchWithPity(
      10,
      pull11to20.nextPity,
      'random',
      alwaysLowestRng
    )
    expect(pull21to30.results[9].tier.amount).toBe(5)
    expect(pull21to30.results[9].pityTriggered).toBe('major')
    expect(pull21to30.nextPity).toEqual({ minorCount: 0, majorCount: 0 })
  })

  it('resets both pity counters immediately when 5.0 RMB is rolled naturally before pull #30', () => {
    const alwaysSupremeRng = () => 0.9995
    const step = rollSingleWithPity(
      { minorCount: 7, majorCount: 22 },
      alwaysSupremeRng
    )

    expect(step.result.tier.amount).toBe(5)
    expect(step.result.pityTriggered).toBeNull()
    expect(step.nextPity).toEqual({ minorCount: 0, majorCount: 0 })
    expect(
      getHighestRarityTier([LUCKY_TIER_MAP['3'], step.result.tier]).id
    ).toBe('5')
  })
})
