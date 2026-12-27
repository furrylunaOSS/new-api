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
import {
  Coins,
  Crown,
  EyeOff,
  Flame,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { toIntlLocale } from '@/i18n/languages'
import { formatCompactNumber, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

import { getDailyRebatePercentLabel } from '../lib/daily-rebate'
import { getMaskedAvatarGlyph } from '../lib/mask-username'
import type { RankingPeriod } from '../types'
import {
  type CallSortMetric,
  getMaskedCallLeaderboard,
  type UserCallRankingEntry,
} from './user-call-leaderboard-data'

export interface UserCallLeaderboardProps {
  period: RankingPeriod
  className?: string
}

interface PodiumMeta {
  borderColor: string
  glowShadow: string
  accentText: string
  badgeBg: string
}

const PODIUM_META: Record<1 | 2 | 3, PodiumMeta> = {
  1: {
    borderColor: 'border-[#ffd859]/70',
    glowShadow: 'shadow-[0_24px_60px_-18px_rgba(255,198,72,0.42)]',
    accentText: 'text-[#ffd859]',
    badgeBg: 'bg-[#b81d18] text-[#fff3cc] border-[#ffd875]/70',
  },
  2: {
    borderColor: 'border-[#f0ab44]/50',
    glowShadow: 'shadow-[0_18px_46px_-18px_rgba(240,171,68,0.28)]',
    accentText: 'text-[#f3be69]',
    badgeBg: 'bg-[#8f241e] text-[#fde9bc] border-[#f0ab44]/60',
  },
  3: {
    borderColor: 'border-[#f4648a]/45',
    glowShadow: 'shadow-[0_18px_46px_-18px_rgba(244,100,138,0.25)]',
    accentText: 'text-[#f68ba7]',
    badgeBg: 'bg-[#7a1e2e] text-[#fde4ec] border-[#f4648a]/55',
  },
}

function PodiumCallerCard(props: {
  entry: UserCallRankingEntry
  rank: 1 | 2 | 3
  pseudonymOnly: boolean
  locale: string | undefined
}) {
  const { t } = useTranslation()
  const meta = PODIUM_META[props.rank]
  const rebateLabel = getDailyRebatePercentLabel(props.rank)
  const displayIdentity = props.pseudonymOnly
    ? props.entry.pseudonymCode
    : props.entry.maskedName
  const avatarGlyph = props.pseudonymOnly
    ? String(props.rank)
    : getMaskedAvatarGlyph(props.entry.maskedName)

  return (
    <div
      className={cn(
        'bg-card/90 relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-1',
        meta.borderColor,
        meta.glowShadow,
        props.rank === 1 && 'md:-translate-y-2 md:p-6'
      )}
    >
      {props.rank === 1 && (
        <div
          aria-hidden='true'
          className='auto-group-flow-border pointer-events-none absolute inset-0 rounded-2xl opacity-85'
        />
      )}
      <div
        aria-hidden='true'
        className='spring-ornament spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-80'
      />

      {/* Top Cinnabar Seal & Honorific */}
      <div className='relative z-10 flex items-center justify-between gap-2'>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 font-serif text-xs font-bold tracking-widest',
            meta.badgeBg
          )}
        >
          {props.rank === 1 && (
            <Crown className='size-3 text-[#ffe380]' aria-hidden='true' />
          )}
          TOP {props.rank}
        </span>

        <span className='border-warning/30 bg-warning/10 text-warning rounded-full border px-2.5 py-0.5 text-[11px] font-medium'>
          {t(props.entry.honorificKey)}
        </span>
      </div>

      {/* Masked User Crest & Desensitized Handle */}
      <div className='relative z-10 my-5 flex items-center gap-3.5'>
        <div
          aria-hidden='true'
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-xl border bg-[linear-gradient(145deg,#4f0d0d,#220708)] font-serif text-lg font-bold text-[#ffe6a3]',
            meta.borderColor
          )}
        >
          {avatarGlyph}
        </div>
        <div className='min-w-0'>
          <div className='text-foreground truncate font-mono text-base font-bold tracking-wide'>
            {displayIdentity}
          </div>
          <div className='text-muted-foreground mt-0.5 truncate text-xs'>
            {props.entry.favoriteClient}
          </div>
        </div>
      </div>

      {/* Daily Top-3 Recharge Quota Rebate Privilege Ribbon */}
      {rebateLabel && (
        <div className='border-warning/40 bg-warning/12 relative z-10 mb-3.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs'>
          <span className='text-warning inline-flex items-center gap-1.5 font-medium'>
            <Coins className='size-3.5 shrink-0' aria-hidden='true' />
            <span>{t('Daily Top-3 Privilege')}</span>
          </span>
          <strong
            className={cn('font-mono font-bold tabular-nums', meta.accentText)}
          >
            {t('Daily Recharge Rebate +{{rate}}', { rate: rebateLabel })}
          </strong>
        </div>
      )}

      {/* Invocation & Token Telemetry */}
      <div className='border-border/60 relative z-10 grid grid-cols-3 gap-2 border-t pt-3.5 text-center'>
        <div className='text-left'>
          <div className='text-muted-foreground text-[11px]'>
            {t('API Calls')}
          </div>
          <div
            className={cn(
              'font-editorial mt-0.5 text-lg font-bold tabular-nums',
              meta.accentText
            )}
          >
            {formatNumber(props.entry.callCount, props.locale)}
          </div>
        </div>

        <div>
          <div className='text-muted-foreground text-[11px]'>
            {t('Token Volume')}
          </div>
          <div className='text-foreground mt-0.5 font-mono text-sm font-semibold tabular-nums'>
            {formatCompactNumber(props.entry.totalTokens, props.locale)}
          </div>
        </div>

        <div className='text-right'>
          <div className='text-muted-foreground text-[11px]'>
            {t('Cache Hit')}
          </div>
          <div className='text-success mt-0.5 font-mono text-sm font-semibold tabular-nums'>
            {props.entry.cacheHitPct.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  )
}

export function UserCallLeaderboard(props: UserCallLeaderboardProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)

  const [sortBy, setSortBy] = useState<CallSortMetric>('calls')
  const [pseudonymOnly, setPseudonymOnly] = useState(false)

  const rows = useMemo(
    () => getMaskedCallLeaderboard(props.period, sortBy),
    [props.period, sortBy]
  )

  const topThree = rows.slice(0, 3)
  const restRows = rows.slice(3)
  const maxCallCount = Math.max(1, ...rows.map((r) => r.callCount))

  const sortOptions: { id: CallSortMetric; labelKey: string }[] = [
    { id: 'calls', labelKey: 'By Calls' },
    { id: 'tokens', labelKey: 'By Tokens' },
    { id: 'cache', labelKey: 'By Cache Hit' },
  ]

  return (
    <section
      aria-labelledby='user-call-leaderboard-heading'
      className={cn('space-y-6', props.className)}
    >
      {/* Header & Privacy Protection Controls */}
      <div className='border-warning/25 bg-card/75 relative overflow-hidden rounded-2xl border p-4 backdrop-blur-xs sm:p-6'>
        <div
          aria-hidden='true'
          className='spring-ornament spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-85'
        />

        <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
          <div className='space-y-1.5'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='inline-flex items-center justify-center rounded-xs border border-[#ffd875]/60 bg-[#b81d18] px-2 py-0.5 font-serif text-[11px] leading-none font-bold tracking-widest text-[#fff3cc]'>
                风云榜
              </span>
              <h2
                id='user-call-leaderboard-heading'
                className='font-editorial text-xl font-semibold tracking-tight sm:text-2xl'
              >
                {t('Spring User Call Leaderboard')}
              </h2>
              <span className='border-success/35 bg-success/12 text-success inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium'>
                <ShieldCheck className='size-3' aria-hidden='true' />
                <span>{t('Privacy Masking Active')}</span>
              </span>
            </div>

            <p className='text-muted-foreground text-xs leading-relaxed sm:text-sm'>
              {t(
                'Usernames are irreversibly desensitized with fixed-length masks so full names and account lengths are never exposed.'
              )}
            </p>
          </div>

          {/* Sort Metric & Pseudonym Shield Controls */}
          <div className='flex flex-wrap items-center gap-2.5'>
            <div
              role='group'
              aria-label={t('Sort leaderboard')}
              className='border-border/75 bg-background/70 inline-flex items-center gap-1 rounded-full border p-1'
            >
              {sortOptions.map((opt) => {
                const active = sortBy === opt.id
                return (
                  <button
                    key={opt.id}
                    type='button'
                    aria-pressed={active}
                    onClick={() => setSortBy(opt.id)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t(opt.labelKey)}
                  </button>
                )
              })}
            </div>

            <button
              type='button'
              aria-pressed={pseudonymOnly}
              onClick={() => setPseudonymOnly((prev) => !prev)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                pseudonymOnly
                  ? 'border-warning/60 bg-warning/16 text-warning'
                  : 'border-border/75 bg-background/70 text-muted-foreground hover:text-foreground'
              )}
            >
              <EyeOff className='size-3.5' aria-hidden='true' />
              <span>
                {pseudonymOnly
                  ? t('Alias Shield On')
                  : t('Switch to Alias Shield')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Imperial Top 3 Podium (2nd - 1st - 3rd on Desktop, 1st - 2nd - 3rd on Mobile) */}
      {topThree.length === 3 && (
        <div className='grid grid-cols-1 items-stretch gap-4 md:grid-cols-3'>
          <div className='order-2 md:order-1'>
            <PodiumCallerCard
              entry={topThree[1]}
              rank={2}
              pseudonymOnly={pseudonymOnly}
              locale={locale}
            />
          </div>
          <div className='order-1 md:order-2'>
            <PodiumCallerCard
              entry={topThree[0]}
              rank={1}
              pseudonymOnly={pseudonymOnly}
              locale={locale}
            />
          </div>
          <div className='order-3'>
            <PodiumCallerCard
              entry={topThree[2]}
              rank={3}
              pseudonymOnly={pseudonymOnly}
              locale={locale}
            />
          </div>
        </div>
      )}

      {/* Ranks 4 - 10 Ornate Gilded Scroll Rows */}
      <div className='border-border/70 bg-card/80 overflow-hidden rounded-2xl border backdrop-blur-xs'>
        <div className='border-border/60 bg-muted/35 text-muted-foreground hidden grid-cols-12 items-center border-b px-5 py-3 font-mono text-[11px] font-medium tracking-wider uppercase sm:grid'>
          <div className='col-span-1'>{t('Rank')}</div>
          <div className='col-span-4'>{t('Masked Caller')}</div>
          <div className='col-span-3'>{t('Call Intensity')}</div>
          <div className='col-span-2 text-right'>{t('API Calls')}</div>
          <div className='col-span-1 text-right'>{t('Token Volume')}</div>
          <div className='col-span-1 text-right'>{t('Cache Hit')}</div>
        </div>

        <ul className='divide-border/50 divide-y'>
          {restRows.map((entry, idx) => {
            const rankNum = idx + 4
            const rankLabel = String(rankNum).padStart(2, '0')
            const displayIdentity = pseudonymOnly
              ? entry.pseudonymCode
              : entry.maskedName
            const avatarGlyph = pseudonymOnly
              ? rankLabel
              : getMaskedAvatarGlyph(entry.maskedName)
            const barWidthPct = Math.max(
              10,
              Math.round((entry.callCount / maxCallCount) * 100)
            )

            return (
              <li
                key={entry.id}
                className='hover:bg-primary/5 grid grid-cols-1 gap-2.5 px-4 py-3.5 transition-colors sm:grid-cols-12 sm:items-center sm:px-5'
              >
                {/* Rank & Masked Caller */}
                <div className='flex items-center justify-between sm:col-span-5 sm:justify-start sm:gap-3.5'>
                  <div className='flex min-w-0 items-center gap-3'>
                    <span className='border-warning/30 bg-warning/10 text-warning inline-flex size-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold tabular-nums'>
                      {rankLabel}
                    </span>
                    <div
                      aria-hidden='true'
                      className='border-border/70 bg-muted/60 text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg border font-serif text-xs font-semibold'
                    >
                      {avatarGlyph}
                    </div>
                    <div className='min-w-0'>
                      <div className='flex items-center gap-2'>
                        <span className='text-foreground truncate font-mono text-sm font-semibold'>
                          {displayIdentity}
                        </span>
                        <span className='border-border/70 text-muted-foreground hidden rounded-full border px-2 py-0.5 text-[10px] lg:inline-flex'>
                          {t(entry.honorificKey)}
                        </span>
                      </div>
                      <p className='text-muted-foreground truncate text-[11px]'>
                        {entry.favoriteClient}
                      </p>
                    </div>
                  </div>

                  {/* Mobile Compact Call Metric */}
                  <div className='text-right sm:hidden'>
                    <div className='text-warning font-mono text-sm font-bold tabular-nums'>
                      {formatNumber(entry.callCount, locale)}
                    </div>
                    <div className='text-muted-foreground font-mono text-[10px] tabular-nums'>
                      {formatCompactNumber(entry.totalTokens, locale)} ·{' '}
                      {entry.cacheHitPct.toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Proportional Vermilion-Gold Progress Bar */}
                <div className='hidden pr-4 sm:col-span-3 sm:block'>
                  <div className='bg-muted/70 h-2 w-full overflow-hidden rounded-full'>
                    <div
                      className='h-full rounded-full bg-[linear-gradient(90deg,#e0382d_0%,#f5b841_65%,#ffd866_100%)] transition-all duration-500'
                      style={{ width: `${barWidthPct}%` }}
                    />
                  </div>
                </div>

                {/* Desktop Numeric Columns */}
                <div className='hidden text-right font-mono text-sm font-bold tabular-nums sm:col-span-2 sm:block'>
                  <span className='text-foreground inline-flex items-center gap-1'>
                    <Flame
                      className='text-primary size-3.5'
                      aria-hidden='true'
                    />
                    {formatNumber(entry.callCount, locale)}
                  </span>
                </div>

                <div className='text-muted-foreground hidden text-right font-mono text-xs font-medium tabular-nums sm:col-span-1 sm:block'>
                  {formatCompactNumber(entry.totalTokens, locale)}
                </div>

                <div className='text-success hidden text-right font-mono text-xs font-semibold tabular-nums sm:col-span-1 sm:block'>
                  {entry.cacheHitPct.toFixed(1)}%
                </div>
              </li>
            )
          })}
        </ul>

        {/* Bottom Privacy Guarantee Footer */}
        <div className='border-border/50 bg-muted/20 text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5 text-[11px]'>
          <span className='inline-flex items-center gap-1.5'>
            <Sparkles className='text-warning size-3' aria-hidden='true' />
            <span>
              {t(
                'Privacy Rule: 1-char names show ✦***, 2-3 char names show X***, 4+ char names show X***Y.'
              )}
            </span>
          </span>
          <span className='inline-flex items-center gap-1 font-mono'>
            <Zap className='text-primary size-3' aria-hidden='true' />
            <span>ZERO RAW HANDLE IN DOM</span>
          </span>
        </div>
      </div>
    </section>
  )
}
