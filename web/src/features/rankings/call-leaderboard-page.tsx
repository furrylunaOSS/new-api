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
import { useState } from 'react'

import { PublicLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'

import {
  DailyTopRebateCard,
  RankingsHero,
  UserCallLeaderboard,
} from './components'
import type { RankingPeriod } from './types'

export function CallLeaderboardPage() {
  const [period, setPeriod] = useState<RankingPeriod>('today')

  return (
    <PublicLayout showMainContainer={false}>
      <div className='relative overflow-hidden'>
        <div
          aria-hidden='true'
          className='zmeowo-aurora-backdrop pointer-events-none absolute inset-x-0 top-0 h-[580px] [mask-image:linear-gradient(to_bottom,black_48%,transparent_100%)]'
        />
        <div
          aria-hidden='true'
          className='zmeowo-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[460px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black_20%,transparent_100%)] opacity-60'
        />
        <PageTransition className='relative mx-auto w-full max-w-[1280px] space-y-8 px-3 pt-16 pb-12 sm:px-6 sm:pt-20 sm:pb-16 xl:px-8'>
          <RankingsHero period={period} onPeriodChange={setPeriod} />
          <DailyTopRebateCard />
          <UserCallLeaderboard period={period} />
        </PageTransition>
      </div>
    </PublicLayout>
  )
}
