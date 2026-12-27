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
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { DailyTopRebateCard } from '../daily-top-rebate-card'
import { UserCallLeaderboard } from '../user-call-leaderboard'

afterEach(() => {
  cleanup()
})

const RAW_SENSITIVE_HANDLES = [
  '夜雨听澜客',
  'furryluna_story',
  '沈清秋',
  '疑问小猫',
  'velvet_quill@proton.me',
  '林深',
  'astrolabe_weaver',
  '白玉镇纸',
  '13890126688',
]

describe('UserCallLeaderboard privacy & controls', () => {
  it('renders masked identities and never leaks any raw full username into DOM text or attributes', () => {
    const view = render(<UserCallLeaderboard period='week' />)
    const htmlSnapshot = view.container.innerHTML

    for (const rawName of RAW_SENSITIVE_HANDLES) {
      expect(htmlSnapshot).not.toContain(rawName)
    }

    expect(screen.getByText('夜***客')).toBeInTheDocument()
    expect(screen.getByText('疑***猫')).toBeInTheDocument()
    expect(screen.getByText('沈***')).toBeInTheDocument()
    expect(screen.getByText('林***')).toBeInTheDocument()
  })

  it('switches to full literary alias shield when toggled by user', async () => {
    const user = userEvent.setup()
    render(<UserCallLeaderboard period='week' />)

    const aliasBtn = screen.getByRole('button', {
      name: /Switch to Alias Shield|切换为完全雅号隐名/i,
    })
    expect(aliasBtn).toHaveAttribute('aria-pressed', 'false')

    await user.click(aliasBtn)

    expect(aliasBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('疑***猫')).toBeNull()
    expect(screen.getByText('绛阙执笔 #01')).toBeInTheDocument()
  })

  it('displays TOP 1 / TOP 2 / TOP 3 badges and +5% daily recharge rebate badges on all three podium cards', () => {
    const view = render(<UserCallLeaderboard period='today' />)
    const text = view.container.textContent ?? ''

    expect(screen.getByText('TOP 1')).toBeInTheDocument()
    expect(screen.getByText('TOP 2')).toBeInTheDocument()
    expect(screen.getByText('TOP 3')).toBeInTheDocument()
    expect(text).not.toContain('状元')
    expect(text).not.toContain('榜眼')
    expect(text).not.toContain('探花')

    const rebateBadges = screen.getAllByText(/\+5%/)
    expect(rebateBadges).toHaveLength(3)
  })
})

describe('DailyTopRebateCard showcase & interactive simulator', () => {
  it('renders uniform 5% rebate tiers for top 3, updates simulated bonus on preset switch, and protects winner privacy', async () => {
    const user = userEvent.setup()
    const view = render(<DailyTopRebateCard />)
    const htmlSnapshot = view.container.innerHTML

    for (const rawName of RAW_SENSITIVE_HANDLES) {
      expect(htmlSnapshot).not.toContain(rawName)
    }

    // Default sample recharge = ¥100 -> three +¥5.00 bonuses
    expect(screen.getAllByText('+¥5.00')).toHaveLength(3)

    // Switch simulator to ¥500 -> three +¥25.00 bonuses
    await user.click(screen.getByRole('button', { name: '¥500' }))
    expect(screen.getAllByText('+¥25.00')).toHaveLength(3)
  })
})
