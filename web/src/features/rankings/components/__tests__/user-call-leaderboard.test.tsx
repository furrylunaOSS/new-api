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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import type {
  DailyRebateSummary,
  UserCallRankingEntry,
} from '../../api/call-leaderboard'
import { maskLeaderboardUsername } from '../../lib/mask-username'
import { DailyTopRebateCard } from '../daily-top-rebate-card'
import { UserCallLeaderboard } from '../user-call-leaderboard'

afterEach(() => {
  cleanup()
})

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  )
}

const SAMPLE_ENTRIES: readonly UserCallRankingEntry[] = [
  {
    rank: 1,
    masked_name: maskLeaderboardUsername('夜雨听澜客'),
    alias_code: 'Caller #01',
    call_count: 1240,
    total_tokens: 8_400_000,
    call_share_pct: 42.5,
  },
  {
    rank: 2,
    masked_name: maskLeaderboardUsername('furryluna_story'),
    alias_code: 'Caller #02',
    call_count: 980,
    total_tokens: 6_100_000,
    call_share_pct: 33.6,
  },
  {
    rank: 3,
    masked_name: maskLeaderboardUsername('沈清秋'),
    alias_code: 'Caller #03',
    call_count: 700,
    total_tokens: 4_200_000,
    call_share_pct: 23.9,
  },
]

const SAMPLE_SUMMARY: DailyRebateSummary = {
  rebate_rate_pct: 5,
  today_date: '2026-12-27',
  today_leaders: [
    {
      rank: 1,
      masked_name: maskLeaderboardUsername('夜雨听澜客'),
      call_count: 1240,
    },
    {
      rank: 2,
      masked_name: maskLeaderboardUsername('furryluna_story'),
      call_count: 980,
    },
  ],
  last_settled_date: '',
  settled_records: [],
}

describe('UserCallLeaderboard production API-driven privacy & controls', () => {
  it('renders clean empty state when no API calls exist in the period instead of fake mock users', () => {
    renderWithQuery(<UserCallLeaderboard period='today' entries={[]} />)
    expect(
      screen.getByText(/No API call records in this period yet|当前周期暂无调用记录/i)
    ).toBeInTheDocument()
  })

  it('renders masked identities, TOP 1/2/3 badges, +5% rebate ribbons, and alias shield without raw handle leaks', async () => {
    const user = userEvent.setup()
    const view = renderWithQuery(
      <UserCallLeaderboard period='today' entries={SAMPLE_ENTRIES} />
    )
    const htmlSnapshot = view.container.innerHTML

    expect(htmlSnapshot).not.toContain('夜雨听澜客')
    expect(htmlSnapshot).not.toContain('furryluna_story')
    expect(htmlSnapshot).not.toContain('沈清秋')

    expect(screen.getByText('夜***客')).toBeInTheDocument()
    expect(screen.getByText('f***y')).toBeInTheDocument()
    expect(screen.getByText('沈***')).toBeInTheDocument()

    expect(screen.getByText('TOP 1')).toBeInTheDocument()
    expect(screen.getByText('TOP 2')).toBeInTheDocument()
    expect(screen.getByText('TOP 3')).toBeInTheDocument()

    expect(screen.getAllByText(/\+5%/)).toHaveLength(3)

    const aliasBtn = screen.getByRole('button', {
      name: /Switch to Alias Shield|切换为完全雅号隐名/i,
    })
    await user.click(aliasBtn)
    expect(screen.queryByText('夜***客')).toBeNull()
    expect(screen.getByText('Caller #01')).toBeInTheDocument()
  })
})

describe('DailyTopRebateCard production API-driven summary & simulator', () => {
  it('renders uniform 5% rebate tiers, honest awaiting/unsettled notices, and interactive simulator', async () => {
    const user = userEvent.setup()
    const view = renderWithQuery(<DailyTopRebateCard summary={SAMPLE_SUMMARY} />)
    const htmlSnapshot = view.container.innerHTML

    expect(htmlSnapshot).not.toContain('夜雨听澜客')
    expect(htmlSnapshot).not.toContain('furryluna_story')

    expect(screen.getAllByText('+¥5.00')).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: '¥500' }))
    expect(screen.getAllByText('+¥25.00')).toHaveLength(3)
  })
})
