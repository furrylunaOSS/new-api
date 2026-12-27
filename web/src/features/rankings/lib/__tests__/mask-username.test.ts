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
  getMaskedAvatarGlyph,
  maskLeaderboardUsername,
} from '../mask-username'

describe('maskLeaderboardUsername', () => {
  it('never exposes full single-character, two-character, or three-character Chinese names', () => {
    expect(maskLeaderboardUsername('喵')).toBe('✦***')
    expect(maskLeaderboardUsername('林深')).toBe('林***')
    expect(maskLeaderboardUsername('沈清秋')).toBe('沈***')
  })

  it('keeps only first and last code points with fixed-length mask for 4+ character names', () => {
    expect(maskLeaderboardUsername('疑问小猫')).toBe('疑***猫')
    expect(maskLeaderboardUsername('夜雨听澜客')).toBe('夜***客')
    expect(maskLeaderboardUsername('furryluna_story')).toBe('f***y')
    expect(maskLeaderboardUsername('🐱小猫作家')).toBe('🐱***家')
  })

  it('masks both local handle and domain host for email usernames', () => {
    expect(maskLeaderboardUsername('velvet_quill@proton.me')).toBe(
      'v***l@p***.me'
    )
    expect(maskLeaderboardUsername('ab@qq.com')).toBe('a***@q***.com')
    expect(maskLeaderboardUsername('x@qq.com')).toBe('✦***@q***.com')
  })

  it('masks middle digits of phone-like numeric identifiers', () => {
    expect(maskLeaderboardUsername('13890126688')).toBe('13****88')
  })

  it('falls back safely on empty or whitespace inputs', () => {
    expect(maskLeaderboardUsername('')).toBe('隐***客')
    expect(maskLeaderboardUsername('   ')).toBe('隐***客')
    expect(maskLeaderboardUsername(null)).toBe('隐***客')
    expect(getMaskedAvatarGlyph('✦***')).toBe('墨')
    expect(getMaskedAvatarGlyph('f***y')).toBe('F')
  })
})
