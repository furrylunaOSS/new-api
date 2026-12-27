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
import { useQuery } from '@tanstack/react-query'
import {
  Calculator,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

import {
  type DailyRebateSummary,
  fetchDailyRebateSummary,
} from '../api/call-leaderboard'
import {
  calculateDailyRebateQuota,
  formatCountdownHMS,
  getDailyRebatePercentLabel,
  getSecondsUntilUtc8Midnight,
} from '../lib/daily-rebate'

export interface DailyTopRebateCardProps {
  summary?: DailyRebateSummary
  className?: string
}

const PRESET_RECHARGE_AMOUNTS = [50, 100, 300, 500, 1000] as const

interface TierDisplayMeta {
  rank: 1 | 2 | 3
  seal: string
  titleKey: string
  accentHex: string
  borderClass: string
  bgClass: string
}

const TIER_METAS: readonly TierDisplayMeta[] = [
  {
    rank: 1,
    seal: 'TOP 1',
    titleKey: 'Daily Call Champion',
    accentHex: '#ffd859',
    borderClass: 'border-[#ffd859]/65',
    bgClass:
      'bg-[linear-gradient(155deg,rgba(184,29,24,0.26)_0%,rgba(255,216,89,0.1)_100%)]',
  },
  {
    rank: 2,
    seal: 'TOP 2',
    titleKey: 'Daily Call Runner-Up',
    accentHex: '#f3be69',
    borderClass: 'border-[#f0ab44]/50',
    bgClass:
      'bg-[linear-gradient(155deg,rgba(143,36,30,0.2)_0%,rgba(240,171,68,0.08)_100%)]',
  },
  {
    rank: 3,
    seal: 'TOP 3',
    titleKey: 'Daily Call Third Place',
    accentHex: '#f68ba7',
    borderClass: 'border-[#f4648a]/45',
    bgClass:
      'bg-[linear-gradient(155deg,rgba(122,30,46,0.2)_0%,rgba(244,100,138,0.08)_100%)]',
  },
]

export function DailyTopRebateCard(props: DailyTopRebateCardProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)

  const [sampleRecharge, setSampleRecharge] = useState<number>(100)
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getSecondsUntilUtc8Midnight()
  )

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSecondsLeft(getSecondsUntilUtc8Midnight())
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  const rebateQuery = useQuery({
    queryKey: ['rankings', 'daily-rebate'],
    queryFn: fetchDailyRebateSummary,
    enabled: props.summary === undefined,
    staleTime: 30_000,
  })

  const data = props.summary ?? rebateQuery.data
  const todayLeaders = data?.today_leaders ?? []
  const settledRecords = data?.settled_records ?? []

  return (
    <section
      aria-labelledby='daily-top-rebate-heading'
      className={cn(
        'border-warning/35 bg-card/85 relative overflow-hidden rounded-2xl border p-5 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xs sm:p-6',
        props.className
      )}
    >
      <div
        aria-hidden='true'
        className='spring-ornament spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90'
      />

      {/* Top Header & Live UTC+8 Midnight Settlement Countdown */}
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <div className='space-y-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='inline-flex items-center justify-center rounded-xs border border-[#ffd875]/65 bg-[#b81d18] px-2 py-0.5 font-serif text-[11px] leading-none font-bold tracking-widest text-[#fff3cc]'>
              日榜返利
            </span>
            <h2
              id='daily-top-rebate-heading'
              className='font-editorial text-lg font-semibold tracking-tight sm:text-xl'
            >
              {t('Daily Top 3 Callers · Recharge Quota Rebate')}
            </h2>
          </div>
          <p className='text-muted-foreground text-xs leading-relaxed sm:text-sm'>
            {t(
              'Settled automatically at 24:00 daily: the top 3 users by daily API call volume each receive 5% of their recharged quota back into their balance.'
            )}
          </p>
        </div>

        <div className='border-warning/40 bg-warning/12 text-warning inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums sm:self-auto'>
          <Clock className='size-3.5' aria-hidden='true' />
          <span>{t('Daily Settlement In')}</span>
          <strong className='text-foreground font-bold'>
            {formatCountdownHMS(secondsLeft)}
          </strong>
        </div>
      </div>

      {/* 3-Column Tier Medallion Cards (TOP 1 / TOP 2 / TOP 3 · +5%) */}
      <div className='mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3'>
        {TIER_METAS.map((tier) => {
          const percentLabel = getDailyRebatePercentLabel(tier.rank) ?? '5%'
          const simulatedBonus = calculateDailyRebateQuota(
            sampleRecharge,
            tier.rank
          )
          const currentLeader = todayLeaders.find((item) => item.rank === tier.rank)

          return (
            <div
              key={tier.rank}
              className={cn(
                'relative flex flex-col justify-between overflow-hidden rounded-xl border p-4 transition-transform duration-300 hover:-translate-y-0.5',
                tier.borderClass,
                tier.bgClass
              )}
            >
              <div className='flex items-center justify-between gap-2'>
                <span className='inline-flex items-center gap-1 rounded-xs border border-[#ffd875]/55 bg-[#9e1915] px-2 py-0.5 font-serif text-xs font-bold tracking-wider text-[#fff4d1]'>
                  {tier.rank === 1 && (
                    <Crown
                      className='size-3 text-[#ffe484]'
                      aria-hidden='true'
                    />
                  )}
                  {tier.seal}
                </span>
                <span className='text-muted-foreground text-xs font-medium'>
                  {t(tier.titleKey)}
                </span>
              </div>

              <div className='my-3.5 flex items-baseline justify-between gap-2'>
                <div>
                  <div className='text-muted-foreground text-[11px]'>
                    {t('Recharge Quota Rebate')}
                  </div>
                  <div
                    className='font-editorial mt-0.5 text-4xl font-bold tracking-tight tabular-nums'
                    style={{ color: tier.accentHex }}
                  >
                    +{percentLabel}
                  </div>
                </div>

                <div className='text-right'>
                  <div className='text-muted-foreground text-[11px]'>
                    {t('Est. Bonus on ¥{{amount}}', { amount: sampleRecharge })}
                  </div>
                  <div className='text-foreground mt-1 inline-flex items-center gap-1 font-mono text-base font-bold tabular-nums'>
                    <Coins
                      className='text-warning size-3.5'
                      aria-hidden='true'
                    />
                    +¥{simulatedBonus.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className='border-border/50 flex items-center justify-between border-t pt-2.5 text-xs'>
                <span className='text-muted-foreground'>
                  {t('Current Today Rank #{{rank}}', { rank: tier.rank })}
                </span>
                {currentLeader ? (
                  <span className='text-foreground font-mono font-semibold'>
                    {currentLeader.masked_name}（
                    {formatNumber(currentLeader.call_count, locale)}）
                  </span>
                ) : (
                  <span className='text-muted-foreground/75 text-[11px]'>
                    {t('Awaiting callers')}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Interactive Recharge Rebate Simulator + Real Settled Honor Roll */}
      <div className='border-border/60 mt-4 grid grid-cols-1 gap-3 border-t pt-4 lg:grid-cols-12 lg:items-center'>
        <div className='flex flex-wrap items-center gap-2 lg:col-span-6'>
          <span className='text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium'>
            <Calculator className='text-warning size-3.5' aria-hidden='true' />
            <span>{t('Simulate Recharge Base')}:</span>
          </span>
          <div
            role='group'
            aria-label={t('Simulate Recharge Base')}
            className='border-border/75 bg-background/70 inline-flex flex-wrap items-center gap-1 rounded-full border p-1'
          >
            {PRESET_RECHARGE_AMOUNTS.map((amt) => {
              const active = sampleRecharge === amt
              return (
                <button
                  key={amt}
                  type='button'
                  aria-pressed={active}
                  onClick={() => setSampleRecharge(amt)}
                  className={cn(
                    'rounded-full px-2.5 py-0.5 font-mono text-xs font-medium transition-colors',
                    active
                      ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  ¥{amt}
                </button>
              )
            })}
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-start gap-2 lg:col-span-6 lg:justify-end'>
          <span className='text-muted-foreground inline-flex items-center gap-1 text-[11px]'>
            <Sparkles className='text-warning size-3' aria-hidden='true' />
            <span>{t("Yesterday's Settled Rebates")}:</span>
          </span>
          {settledRecords.length > 0 ? (
            settledRecords.map((rec) => (
              <span
                key={`${rec.settle_date}-${rec.rank}`}
                className='border-success/30 bg-success/10 text-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px]'
              >
                <CheckCircle2
                  className='text-success size-3'
                  aria-hidden='true'
                />
                <span>{rec.masked_name}</span>
                <strong className='text-warning'>
                  +{rec.rebate_rate_pct}%
                </strong>
              </span>
            ))
          ) : (
            <span className='text-muted-foreground text-[11px]'>
              {t('Settled winners will appear after 24:00 daily settlement')}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
