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
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  AlertTriangle,
  ArrowRight,
  Coins,
  Crown,
  Flame,
  Layers,
  Sparkles,
  Ticket,
  X,
  Zap,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { SectionPageLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useStatus } from '@/hooks/use-status'
import { getSelf } from '@/lib/api'
import { formatQuotaWithCurrency } from '@/lib/currency'
import { handleServerError } from '@/lib/handle-server-error'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

import {
  drawUserLotteryBatch,
  fetchUserLotteryStatus,
  mapQuotaToLuckyTier,
  QUOTA_PER_UNIT_DEFAULT,
} from './api'
import { ArcanaFxCanvas } from './components/arcana-fx-canvas'
import { ArcanaTarotCard } from './components/arcana-tarot-card'
import { ArcanaTierCompendium } from './components/arcana-tier-compendium'
import { SacredAstrolabeRing } from './components/sacred-astrolabe-ring'
import {
  getHighestRarityTier,
  LUCKY_TIERS,
  MAJOR_PITY_THRESHOLD,
  MINOR_PITY_THRESHOLD,
} from './constants'
import type { BatchCardEntry, DrawCount, DrawPhase, LuckyTier } from './types'

const FAN_SLOTS = [
  { index: 0, angle: -24, offsetX: -178, offsetY: 28 },
  { index: 1, angle: -15, offsetX: -108, offsetY: 11 },
  { index: 2, angle: -5, offsetX: -36, offsetY: 2 },
  { index: 3, angle: 5, offsetX: 36, offsetY: 2 },
  { index: 4, angle: 15, offsetX: 108, offsetY: 11 },
  { index: 5, angle: 24, offsetX: 178, offsetY: 28 },
] as const

const MINOR_PITY_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

function computePct(progress: number, threshold: number): number {
  if (threshold <= 0) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round((progress / threshold) * 100)))
}

export function LuckyDrawPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { status } = useStatus()
  const quotaPerUnit =
    Number(status?.quota_per_unit) > 0
      ? Number(status?.quota_per_unit)
      : QUOTA_PER_UNIT_DEFAULT

  const [phase, setPhase] = useState<DrawPhase>('idle')
  const [drawCount, setDrawCount] = useState<DrawCount>(1)
  const [batchCards, setBatchCards] = useState<BatchCardEntry[]>([])
  const [activeTier, setActiveTier] = useState<LuckyTier>(LUCKY_TIERS[5])
  const [spotlightEntry, setSpotlightEntry] = useState<BatchCardEntry | null>(
    null
  )
  const [burstKey, setBurstKey] = useState(0)
  const [recentGain, setRecentGain] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const timersRef = useRef<number[]>([])

  const userQuery = useQuery({
    queryKey: ['self-quota-lucky-draw'],
    queryFn: async () => {
      const res = await getSelf()
      if (res.success && res.data) {
        return res.data
      }
      return null
    },
    staleTime: 15_000,
  })

  const lotteryQuery = useQuery({
    queryKey: ['lottery-status'],
    queryFn: async () => {
      const res = await fetchUserLotteryStatus()
      if (res.success && res.data) {
        return res.data
      }
      throw createServerError(res, t('Failed to load lottery activity'))
    },
    staleTime: 15_000,
  })

  const lotteryData = lotteryQuery.data
  const availableTickets = Math.max(
    0,
    Number(lotteryData?.available_tickets ?? 0)
  )
  const minorCount = Math.min(
    MINOR_PITY_THRESHOLD - 1,
    Math.max(0, Number(lotteryData?.minor_pity_count ?? 0))
  )
  const majorCount = Math.min(
    MAJOR_PITY_THRESHOLD - 1,
    Math.max(0, Number(lotteryData?.major_pity_count ?? 0))
  )
  const isBound = lotteryData?.bound !== false
  const isEnabled = lotteryData?.enabled !== false

  const clearPendingTimers = useCallback(() => {
    for (const timerId of timersRef.current) {
      window.clearTimeout(timerId)
    }
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => {
      clearPendingTimers()
    }
  }, [clearPendingTimers])

  const startSummon = useCallback(
    async (count: DrawCount) => {
      if (submitting || phase === 'summoning') {
        return
      }
      if (!isEnabled) {
        toast.error('当前祈愿抽奖活动暂未开启')
        return
      }
      if (!isBound) {
        toast.error('领取抽奖福利前请先加入官方 QQ 群并完成绑定')
        return
      }
      if (availableTickets < count) {
        toast.error(
          `祈愿抽奖券不足（当前剩余 ${availableTickets} 张，${count} 抽需消耗 ${count} 张）`
        )
        return
      }

      clearPendingTimers()
      setSpotlightEntry(null)
      setRecentGain(null)
      setDrawCount(count)
      setSubmitting(true)
      setPhase('summoning')

      const summonStartedAt = Date.now()

      try {
        const res = await drawUserLotteryBatch(count)
        if (!res.success || !res.data) {
          setPhase('idle')
          setSubmitting(false)
          handleServerError(res, '祈愿抽卡失败，请稍后重试')
          return
        }

        const payload = res.data
        const rawDraws =
          payload.draws && payload.draws.length > 0
            ? payload.draws
            : [{ quota_awarded: payload.quota_awarded, pity_triggered: null }]

        const entries: BatchCardEntry[] = rawDraws.map((item, idx) => ({
          slotId: `${payload.created_at}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          tier: mapQuotaToLuckyTier(item.quota_awarded, quotaPerUnit),
          pityTriggered: item.pity_triggered ?? null,
          revealed: false,
        }))

        const highestTier = getHighestRarityTier(entries.map((e) => e.tier))
        const totalWonUnits = entries.reduce((s, e) => s + e.tier.amount, 0)

        setActiveTier(highestTier)
        setBatchCards(entries)

        const elapsed = Date.now() - summonStartedAt
        const remainingChargeMs = Math.max(240, 860 - elapsed)

        if (count === 1) {
          const tReveal = window.setTimeout(() => {
            setBatchCards((prev) =>
              prev.map((item) => ({ ...item, revealed: true }))
            )
            setPhase('revealing')
            setBurstKey((prev) => prev + 1)
            setRecentGain(totalWonUnits)
          }, remainingChargeMs)

          const tDone = window.setTimeout(() => {
            setPhase('revealed')
            setSubmitting(false)
            void queryClient.invalidateQueries({ queryKey: ['lottery-status'] })
            void queryClient.invalidateQueries({
              queryKey: ['self-quota-lucky-draw'],
            })
          }, remainingChargeMs + 640)

          timersRef.current.push(tReveal, tDone)
          return
        }

        const tDeal = window.setTimeout(() => {
          setPhase('revealing')
          setBurstKey((prev) => prev + 1)
        }, remainingChargeMs)
        timersRef.current.push(tDeal)

        entries.forEach((entry, idx) => {
          const flipDelay = remainingChargeMs + 340 + idx * 140
          const tFlip = window.setTimeout(() => {
            setBatchCards((prev) =>
              prev.map((c, cIdx) =>
                cIdx === idx ? { ...c, revealed: true } : c
              )
            )
            if (entry.tier.isHighRarity) {
              setBurstKey((prev) => prev + 1)
            }
          }, flipDelay)
          timersRef.current.push(tFlip)
        })

        const finishDelay = remainingChargeMs + 340 + entries.length * 140 + 300
        const tFinish = window.setTimeout(() => {
          setPhase('revealed')
          setSubmitting(false)
          setRecentGain(totalWonUnits)
          if (highestTier.isHighRarity) {
            setBurstKey((prev) => prev + 1)
          }
          void queryClient.invalidateQueries({ queryKey: ['lottery-status'] })
          void queryClient.invalidateQueries({
            queryKey: ['self-quota-lucky-draw'],
          })
        }, finishDelay)
        timersRef.current.push(tFinish)
      } catch (error) {
        setPhase('idle')
        setSubmitting(false)
        handleServerError(error, '祈愿抽卡请求失败，请稍后重试')
      }
    },
    [
      availableTickets,
      clearPendingTimers,
      isBound,
      isEnabled,
      phase,
      queryClient,
      quotaPerUnit,
      submitting,
    ]
  )

  const handleFlipAllInstantly = useCallback(() => {
    clearPendingTimers()
    const totalWonUnits = batchCards.reduce((s, e) => s + e.tier.amount, 0)
    setBatchCards((prev) => prev.map((item) => ({ ...item, revealed: true })))
    setPhase('revealed')
    setSubmitting(false)
    setRecentGain(totalWonUnits)
    setBurstKey((prev) => prev + 1)
    void queryClient.invalidateQueries({ queryKey: ['lottery-status'] })
    void queryClient.invalidateQueries({ queryKey: ['self-quota-lucky-draw'] })
  }, [batchCards, clearPendingTimers, queryClient])

  const handleBatchCardClick = useCallback(
    (index: number) => {
      const target = batchCards[index]
      if (!target) {
        return
      }
      if (!target.revealed) {
        const nextCards = batchCards.map((item, idx) =>
          idx === index ? { ...item, revealed: true } : item
        )
        setBatchCards(nextCards)
        if (target.tier.isHighRarity) {
          setBurstKey((prev) => prev + 1)
        }
        if (nextCards.every((item) => item.revealed)) {
          clearPendingTimers()
          const totalWonUnits = nextCards.reduce(
            (s, e) => s + e.tier.amount,
            0
          )
          setPhase('revealed')
          setSubmitting(false)
          setRecentGain(totalWonUnits)
          void queryClient.invalidateQueries({ queryKey: ['lottery-status'] })
          void queryClient.invalidateQueries({
            queryKey: ['self-quota-lucky-draw'],
          })
        }
        return
      }
      setSpotlightEntry(target)
    },
    [batchCards, clearPendingTimers, queryClient]
  )

  const handleReturnToSpread = useCallback(() => {
    if (phase === 'summoning' || submitting) {
      return
    }
    clearPendingTimers()
    setSpotlightEntry(null)
    setRecentGain(null)
    setPhase('idle')
  }, [clearPendingTimers, phase, submitting])

  const isSummoning = phase === 'summoning'
  const allRevealed =
    batchCards.length > 0 && batchCards.every((item) => item.revealed)
  const batchTotalAmount = batchCards.reduce(
    (sum, item) => sum + item.tier.amount,
    0
  )
  const highRarityHits = batchCards.filter((item) => item.tier.isHighRarity)
  const minorRemaining = MINOR_PITY_THRESHOLD - minorCount
  const majorRemaining = MAJOR_PITY_THRESHOLD - majorCount
  const majorPct = Math.min(
    100,
    Math.round((majorCount / MAJOR_PITY_THRESHOLD) * 100)
  )

  let summoningBannerText = '✦ 祥云聚瑞 · 正在开启新春灵签 ✦'
  if (activeTier.isSupreme && phase !== 'summoning') {
    summoningBannerText = '✦ 紫微星动 · 金龙捧日至尊五元神签降临 ✦'
  } else if (drawCount === 10) {
    summoningBannerText = '✦ 十全十美 · 金龙聚瑞开启十连鸿运 ✦'
  } else if (drawCount === 5) {
    summoningBannerText = '✦ 五福临门 · 华灯齐耀开启五连瑞签 ✦'
  }

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>
        {t('Spring Lucky Draw')}
      </SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <div className='relative overflow-hidden rounded-3xl'>
          <div
            aria-hidden='true'
            className='zmeowo-aurora-backdrop pointer-events-none absolute inset-x-0 top-0 h-[680px] [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]'
          />

          <PageTransition className='relative mx-auto w-full max-w-6xl pb-10'>
            {/*QQ Group Binding Guard Banner*/}
            {lotteryData && !isBound && (
              <div className='border-warning/55 bg-warning/14 mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:text-sm'>
                <div className='flex items-center gap-2.5'>
                  <AlertTriangle
                    className='text-warning size-4 shrink-0'
                    aria-hidden='true'
                  />
                  <span className='text-foreground font-medium'>
                    领取祈愿抽奖福利前，请先加入官方 QQ 群并完成账号绑定。
                  </span>
                </div>
                <a
                  href='/qq-bind'
                  className='bg-primary text-primary-foreground inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-opacity hover:opacity-90'
                >
                  <span>前往绑定 QQ 群</span>
                  <ArrowRight className='size-3.5' aria-hidden='true' />
                </a>
              </div>
            )}

            {/* Festive Spring Header & Real Account Quota + Tickets */}
            <div className='flex flex-col items-center pt-2 text-center'>
              <div className='border-warning/45 bg-primary/14 text-warning mb-2.5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase'>
                <Flame className='text-primary size-3.5' aria-hidden='true' />
                <span>ZMEOWO // 新春祈愿 · 双保底余额抽奖</span>
              </div>

              <h1 className='font-editorial text-[clamp(1.75rem,3.6vw,2.65rem)] leading-tight font-semibold tracking-tight'>
                绛阙迎春 ·{' '}
                <span className='bg-[linear-gradient(135deg,#ff5545_0%,#ffd659_52%,#e87aff_100%)] bg-clip-text text-transparent'>
                  紫微金鲤祈愿
                </span>
              </h1>
              <p className='text-muted-foreground mt-2 max-w-2xl text-xs leading-relaxed sm:text-sm'>
                使用祈愿抽奖券抽取 0.01 ~ 5.0 元八档余额奖励（0.01 与 0.02 元合计占比{' '}
                <strong className='text-foreground'>75%</strong>）。
                <strong className='text-warning'>
                  累计 10 抽必出小保底 3.0 元
                </strong>
                ，
                <strong className='text-[#f09eff]'>
                  累计 30 抽必出终极大保底 5.0 元
                </strong>
                ，抽中额度实时发放至账户余额。
              </p>

              {/* Real Account Balance & Available Tickets Pills */}
              <div className='mt-4 flex flex-wrap items-center justify-center gap-3'>
                <div className='border-warning/35 bg-card/90 relative inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 shadow-xs backdrop-blur-md'>
                  <Coins className='text-warning size-4' aria-hidden='true' />
                  <span className='text-muted-foreground text-xs'>
                    当前账户余额
                  </span>
                  {userQuery.isLoading ? (
                    <Skeleton className='h-5 w-16' />
                  ) : (
                    <span className='font-editorial text-foreground text-base font-bold tabular-nums'>
                      {formatQuotaWithCurrency(userQuery.data?.quota ?? 0)}
                    </span>
                  )}
                  <AnimatePresence>
                    {recentGain !== null && (
                      <motion.span
                        key={`${burstKey}-${recentGain}`}
                        initial={{ opacity: 0, y: 8, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8 }}
                        className='border-warning/45 bg-warning/18 text-warning rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums'
                      >
                        +¥{recentGain.toFixed(2)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div className='border-primary/40 bg-primary/10 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 shadow-xs backdrop-blur-md'>
                  <Ticket className='text-primary size-4' aria-hidden='true' />
                  <span className='text-muted-foreground text-xs'>
                    可用祈愿券
                  </span>
                  {lotteryQuery.isLoading ? (
                    <Skeleton className='h-5 w-10' />
                  ) : (
                    <strong className='font-editorial text-primary text-base font-bold tabular-nums'>
                      {availableTickets} 张
                    </strong>
                  )}
                </div>
              </div>

              {/* ── LIVE SERVER DUAL PITY PROGRESS GAUGES (10-PULL 3 RMB & 30-PULL 5 RMB) ── */}
              <div className='border-warning/25 bg-card/70 mt-4 grid w-full max-w-3xl grid-cols-1 gap-3.5 rounded-2xl border p-3.5 text-left backdrop-blur-md sm:grid-cols-2'>
                {/* 10-Pull Minor Pity (3.0 RMB) */}
                <div className='space-y-1.5'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-editorial text-warning font-semibold'>
                      小保底 · 瑞狮献瑞（¥3.0）
                    </span>
                    <span className='text-muted-foreground font-mono text-[11px] tabular-nums'>
                      {minorRemaining === 1 ? (
                        <strong className='text-warning animate-pulse'>
                          下一抽必出 ¥3.0+
                        </strong>
                      ) : (
                        <>
                          已垫{' '}
                          <strong className='text-foreground'>
                            {minorCount}
                          </strong>
                          /{MINOR_PITY_THRESHOLD} · 剩{' '}
                          <strong className='text-warning'>
                            {minorRemaining}
                          </strong>{' '}
                          抽必出
                        </>
                      )}
                    </span>
                  </div>
                  <div className='grid grid-cols-10 gap-1'>
                    {MINOR_PITY_SLOTS.map((idx) => (
                      <span
                        key={idx}
                        className={cn(
                          'h-2 rounded-full transition-colors duration-300',
                          idx < minorCount
                            ? 'bg-[linear-gradient(90deg,#f0ab44,#ffd84f)] shadow-[0_0_8px_rgba(255,216,79,0.55)]'
                            : 'bg-muted/75'
                        )}
                      />
                    ))}
                  </div>
                </div>

                {/* 30-Pull Major Pity (5.0 RMB Supreme Grand Prize) */}
                <div className='space-y-1.5'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-editorial font-semibold text-[#f3a6ff]'>
                      大保底 · 紫微龙腾（¥5.0 大奖）
                    </span>
                    <span className='text-muted-foreground font-mono text-[11px] tabular-nums'>
                      {majorRemaining === 1 ? (
                        <strong className='animate-pulse text-[#ffe46b]'>
                          下一抽必出 ¥5.0！
                        </strong>
                      ) : (
                        <>
                          已垫{' '}
                          <strong className='text-foreground'>
                            {majorCount}
                          </strong>
                          /{MAJOR_PITY_THRESHOLD} · 剩{' '}
                          <strong className='text-[#f3a6ff]'>
                            {majorRemaining}
                          </strong>{' '}
                          抽必出
                        </>
                      )}
                    </span>
                  </div>
                  <div className='bg-muted/75 h-2 w-full overflow-hidden rounded-full'>
                    <div
                      className='h-full rounded-full bg-[linear-gradient(90deg,#e63e32_0%,#ffd84f_55%,#e86bff_100%)] transition-all duration-500'
                      style={{ width: `${majorPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* ── REAL TICKET EARNING TASK PROGRESS STRIP ── */}
              {lotteryData && (
                <div className='border-border/65 bg-card/65 mt-3 grid w-full max-w-3xl grid-cols-2 gap-2.5 rounded-2xl border p-3 text-left text-xs sm:grid-cols-4'>
                  {lotteryData.spend_threshold_quota > 0 && (
                    <div className='space-y-1'>
                      <div className='flex items-center justify-between text-[11px]'>
                        <span className='text-muted-foreground'>消费获券</span>
                        <span className='font-mono tabular-nums'>
                          {computePct(
                            lotteryData.spend_progress_quota,
                            lotteryData.spend_threshold_quota
                          )}
                          %
                        </span>
                      </div>
                      <Progress
                        value={computePct(
                          lotteryData.spend_progress_quota,
                          lotteryData.spend_threshold_quota
                        )}
                        className='h-1.5'
                      />
                    </div>
                  )}

                  {lotteryData.topup_threshold_quota > 0 && (
                    <div className='space-y-1'>
                      <div className='flex items-center justify-between text-[11px]'>
                        <span className='text-muted-foreground'>充值获券</span>
                        <span className='font-mono tabular-nums'>
                          {computePct(
                            lotteryData.topup_progress_quota,
                            lotteryData.topup_threshold_quota
                          )}
                          %
                        </span>
                      </div>
                      <Progress
                        value={computePct(
                          lotteryData.topup_progress_quota,
                          lotteryData.topup_threshold_quota
                        )}
                        className='h-1.5'
                      />
                    </div>
                  )}

                  {lotteryData.token_threshold > 0 && (
                    <div className='space-y-1'>
                      <div className='flex items-center justify-between text-[11px]'>
                        <span className='text-muted-foreground'>Token获券</span>
                        <span className='font-mono tabular-nums'>
                          {computePct(
                            lotteryData.token_progress,
                            lotteryData.token_threshold
                          )}
                          %
                        </span>
                      </div>
                      <Progress
                        value={computePct(
                          lotteryData.token_progress,
                          lotteryData.token_threshold
                        )}
                        className='h-1.5'
                      />
                    </div>
                  )}

                  {lotteryData.daily_call_threshold > 0 && (
                    <div className='space-y-1'>
                      <div className='flex items-center justify-between text-[11px]'>
                        <span className='text-muted-foreground'>
                          今日调用券
                        </span>
                        <span className='font-mono tabular-nums'>
                          {lotteryData.daily_call_completed
                            ? '已领'
                            : `${Math.min(lotteryData.daily_calls, lotteryData.daily_call_threshold)}/${lotteryData.daily_call_threshold}`}
                        </span>
                      </div>
                      <Progress
                        value={
                          lotteryData.daily_call_completed
                            ? 100
                            : computePct(
                                lotteryData.daily_calls,
                                lotteryData.daily_call_threshold
                              )
                        }
                        className='h-1.5'
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ── DAILY TOP-3 CALLERS RECHARGE REBATE CROSS-LINK BANNER ── */}
              <div className='border-warning/35 bg-card/75 mt-3 flex w-full max-w-3xl flex-col items-center justify-between gap-2.5 rounded-2xl border px-4 py-2.5 text-xs backdrop-blur-md sm:flex-row'>
                <div className='flex flex-wrap items-center justify-center gap-2 sm:justify-start'>
                  <span className='inline-flex items-center gap-1 rounded-xs border border-[#ffd875]/65 bg-[#b81d18] px-2 py-0.5 font-serif text-[11px] leading-none font-bold tracking-widest text-[#fff3cc]'>
                    <Crown
                      className='size-3 text-[#ffe380]'
                      aria-hidden='true'
                    />
                    日榜返利
                  </span>
                  <span className='text-muted-foreground'>
                    每日调用量最高的前三名，24:00 自动返还当日充值额度的{' '}
                    <strong className='text-[#ffd859]'>5%</strong>
                  </span>
                </div>
                <Link
                  to='/leaderboard'
                  className='border-warning/45 bg-warning/15 text-warning hover:bg-warning/25 inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 font-medium transition-colors'
                >
                  <span>查看今日 TOP 3 冲榜</span>
                  <ArrowRight className='size-3.5' aria-hidden='true' />
                </Link>
              </div>
            </div>

            {/* ── GRAND SPRING FESTIVAL ALTAR STAGE ── */}
            <div className='border-warning/25 bg-card/40 relative mt-6 flex min-h-[540px] flex-col items-center justify-between overflow-hidden rounded-3xl border px-3 py-8 shadow-[0_32px_88px_-26px_rgba(0,0,0,0.62)] backdrop-blur-xs sm:min-h-[600px] sm:px-6 sm:py-10'>
              <div
                aria-hidden='true'
                className='spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85'
              />

              <SacredAstrolabeRing phase={phase} activeTier={activeTier} />

              <ArcanaFxCanvas
                phase={phase}
                activeTier={activeTier}
                drawCount={drawCount}
                burstKey={burstKey}
              />

              <AnimatePresence>
                {phase === 'revealing' && (
                  <motion.div
                    key={`pillar-${burstKey}`}
                    aria-hidden='true'
                    initial={{ opacity: 0, scaleX: 0.25 }}
                    animate={{
                      opacity: [0, 0.92, 0],
                      scaleX: [0.3, 1.4, 1.9],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.92, ease: 'easeOut' }}
                    className='pointer-events-none absolute inset-y-0 z-10 w-64 blur-2xl'
                    style={{
                      background: `linear-gradient(180deg, transparent 0%, rgba(${activeTier.glowRgb}, 0.76) 50%, transparent 100%)`,
                    }}
                  />
                )}
              </AnimatePresence>

              {/* ── CENTER STAGE CONTENT ── */}
              <div className='relative z-30 my-auto flex w-full items-center justify-center py-2'>
                <AnimatePresence mode='wait'>
                  {phase === 'idle' && (
                    <motion.div
                      key='idle-fan'
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.88, filter: 'blur(6px)' }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      className='relative flex h-[320px] w-full max-w-3xl items-center justify-center sm:h-[350px]'
                    >
                      {FAN_SLOTS.map((slot) => (
                        <motion.div
                          key={slot.index}
                          initial={{ opacity: 0, y: 64, rotate: 0, x: 0 }}
                          animate={{
                            opacity: 1,
                            x: slot.offsetX,
                            y: slot.offsetY,
                            rotate: slot.angle,
                          }}
                          whileHover={{
                            y: slot.offsetY - 24,
                            scale: 1.08,
                            zIndex: 40,
                            transition: {
                              type: 'spring',
                              stiffness: 340,
                              damping: 20,
                            },
                          }}
                          transition={{
                            delay: slot.index * 0.05,
                            duration: 0.52,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ zIndex: 10 + slot.index }}
                          className='absolute max-sm:scale-[0.76]'
                        >
                          <ArcanaTarotCard
                            tier={activeTier}
                            flipped={false}
                            size='fan'
                            onClick={() => {
                              void startSummon(1)
                            }}
                            ariaLabel={`单抽开启第 ${slot.index + 1} 张新春瑞签`}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {phase === 'summoning' && (
                    <motion.div
                      key='summoning-core'
                      initial={{ scale: 0.72, opacity: 0, y: 24 }}
                      animate={{
                        scale: [0.82, 1.06, 0.98, 1.09],
                        opacity: 1,
                        y: [16, -10, -4, -14],
                        rotateZ: [0, -1.8, 1.8, -1.2, 0],
                      }}
                      exit={{ scale: 1.16, opacity: 0, filter: 'blur(8px)' }}
                      transition={{ duration: 0.88, ease: 'easeInOut' }}
                      className='flex flex-col items-center'
                    >
                      <ArcanaTarotCard
                        tier={activeTier}
                        flipped={false}
                        charging
                        size={drawCount === 1 ? 'hero' : 'fan'}
                      />
                    </motion.div>
                  )}

                  {(phase === 'revealing' || phase === 'revealed') &&
                    drawCount === 1 &&
                    batchCards[0] && (
                      <motion.div
                        key={`single-${batchCards[0].slotId}`}
                        initial={{ scale: 0.86, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 230,
                          damping: 20,
                        }}
                        className='flex flex-col items-center'
                      >
                        <ArcanaTarotCard
                          tier={batchCards[0].tier}
                          pityTriggered={batchCards[0].pityTriggered}
                          flipped={batchCards[0].revealed}
                          interactiveTilt={phase === 'revealed'}
                          size='hero'
                        />
                      </motion.div>
                    )}

                  {(phase === 'revealing' || phase === 'revealed') &&
                    drawCount > 1 && (
                      <motion.div
                        key={`batch-${drawCount}-${batchCards[0]?.slotId ?? 'x'}`}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35 }}
                        className={cn(
                          'mx-auto justify-items-center',
                          drawCount === 5
                            ? 'flex flex-wrap items-center justify-center gap-3 sm:gap-4'
                            : 'grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3.5'
                        )}
                      >
                        {batchCards.map((entry, idx) => (
                          <motion.div
                            key={entry.slotId}
                            initial={{ opacity: 0, y: 36, scale: 0.84 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            whileHover={{
                              y: -8,
                              scale: 1.04,
                              zIndex: 30,
                            }}
                            transition={{
                              delay: idx * 0.042,
                              duration: 0.44,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            <ArcanaTarotCard
                              tier={entry.tier}
                              pityTriggered={entry.pityTriggered}
                              flipped={entry.revealed}
                              teaserGlow={!entry.revealed}
                              interactiveTilt={entry.revealed}
                              size={drawCount === 5 ? 'batch5' : 'batch10'}
                              onClick={() => handleBatchCardClick(idx)}
                              ariaLabel={`第 ${idx + 1} 张瑞签：${entry.revealed ? `${entry.tier.cardName} +¥${entry.tier.amountLabel}` : '点击翻开'}`}
                            />
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                </AnimatePresence>
              </div>

              {/* ── STAGE ACTION BAR (1-PULL / 5-PULL / 10-PULL WITH REAL TICKETS) ── */}
              <div className='relative z-30 mt-5 flex w-full flex-col items-center justify-center gap-3 text-center'>
                {isSummoning && (
                  <p className='font-editorial text-warning animate-pulse text-sm font-semibold tracking-widest'>
                    {summoningBannerText}
                  </p>
                )}

                {phase === 'revealing' && drawCount > 1 && !allRevealed && (
                  <div className='flex items-center gap-3'>
                    <span className='font-editorial text-warning text-xs tracking-wider sm:text-sm'>
                      灵签逐张揭晓中…
                    </span>
                    <Button
                      size='sm'
                      onClick={handleFlipAllInstantly}
                      className='rounded-full bg-[linear-gradient(135deg,#e6392e,#d98a1e)] px-4 text-xs font-semibold text-white'
                    >
                      <Zap className='mr-1 size-3.5' aria-hidden='true' />
                      立即全开
                    </Button>
                  </div>
                )}

                {phase === 'revealed' && batchCards.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='border-warning/35 bg-background/75 mb-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border px-4 py-1.5 text-xs backdrop-blur-md sm:text-sm'
                  >
                    <span className='text-warning font-editorial font-semibold'>
                      {drawCount === 1
                        ? '新春开签大吉：'
                        : `${drawCount} 连开运揭晓：`}
                    </span>
                    <span>
                      已入账{' '}
                      <strong className='text-warning font-mono text-base font-bold tabular-nums'>
                        +¥{batchTotalAmount.toFixed(2)}
                      </strong>{' '}
                      余额
                    </span>
                    {batchCards.some((c) => c.pityTriggered === 'major') && (
                      <span className='rounded-full bg-[#b81d18] px-2 py-0.5 font-mono text-[11px] font-bold text-[#fff3c2]'>
                        ✦ 触发30抽大保底（¥5.0 紫微龙腾）
                      </span>
                    )}
                    {!batchCards.some((c) => c.pityTriggered === 'major') &&
                      batchCards.some((c) => c.pityTriggered === 'minor') && (
                        <span className='border-warning/45 bg-warning/15 text-warning rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold'>
                          ✦ 触发10抽小保底（¥3.0 瑞狮献瑞）
                        </span>
                      )}
                    {highRarityHits.length > 0 && (
                      <span className='text-primary font-medium'>
                        · 最高【{activeTier.cardName}】
                      </span>
                    )}
                  </motion.div>
                )}

                {!isSummoning &&
                  !(phase === 'revealing' && drawCount > 1 && !allRevealed) && (
                    <div className='flex flex-wrap items-center justify-center gap-2.5 sm:gap-3'>
                      <Button
                        variant='outline'
                        disabled={
                          submitting ||
                          lotteryQuery.isLoading ||
                          !isEnabled ||
                          !isBound ||
                          availableTickets < 1
                        }
                        onClick={() => {
                          void startSummon(1)
                        }}
                        className='border-primary/45 bg-background/70 hover:bg-primary/14 h-11 rounded-full px-5 text-xs font-semibold sm:px-6 sm:text-sm'
                      >
                        <Sparkles
                          className='text-primary mr-1.5 size-4'
                          aria-hidden='true'
                        />
                        单抽（1 券）
                      </Button>

                      <Button
                        disabled={
                          submitting ||
                          lotteryQuery.isLoading ||
                          !isEnabled ||
                          !isBound ||
                          availableTickets < 5
                        }
                        onClick={() => {
                          void startSummon(5)
                        }}
                        className='h-11 rounded-full bg-[linear-gradient(135deg,#c9241d_0%,#e64833_100%)] px-6 text-xs font-semibold text-[#fff9eb] shadow-[0_10px_28px_-8px_rgba(230,62,48,0.6)] hover:opacity-95 sm:px-7 sm:text-sm'
                      >
                        <Flame
                          className='mr-1.5 size-4 text-[#ffe082]'
                          aria-hidden='true'
                        />
                        五连抽（5 券）
                      </Button>

                      <Button
                        disabled={
                          submitting ||
                          lotteryQuery.isLoading ||
                          !isEnabled ||
                          !isBound ||
                          availableTickets < 10
                        }
                        onClick={() => {
                          void startSummon(10)
                        }}
                        className='h-11 rounded-full border border-[#ffe28a]/55 bg-[linear-gradient(135deg,#b81914_0%,#e33b2b_46%,#d48817_100%)] px-6 text-xs font-bold text-[#fffbe8] shadow-[0_12px_34px_-6px_rgba(245,175,56,0.58)] hover:opacity-95 sm:px-8 sm:text-sm'
                      >
                        <Crown
                          className='mr-1.5 size-4 text-[#fff0a6]'
                          aria-hidden='true'
                        />
                        十连抽（10 券 · 必出小保底）
                      </Button>

                      {phase !== 'idle' && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={handleReturnToSpread}
                          className='text-muted-foreground hover:text-foreground h-10 rounded-full px-3.5 text-xs'
                        >
                          <Layers
                            className='mr-1 size-3.5'
                            aria-hidden='true'
                          />
                          返回扇形牌阵
                        </Button>
                      )}
                    </div>
                  )}
              </div>
            </div>

            <ArcanaTierCompendium
              recentDraws={lotteryData?.recent_draws ?? []}
              quotaPerUnit={quotaPerUnit}
            />
          </PageTransition>

          {/* 3D Holographic Spotlight Modal */}
          <AnimatePresence>
            {spotlightEntry && (
              <motion.div
                key='spotlight-overlay'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSpotlightEntry(null)}
                className='fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md'
              >
                <motion.div
                  initial={{ scale: 0.84, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.88, y: 12, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  onClick={(e) => e.stopPropagation()}
                  className='relative flex flex-col items-center gap-4'
                >
                  <ArcanaTarotCard
                    tier={spotlightEntry.tier}
                    pityTriggered={spotlightEntry.pityTriggered}
                    flipped
                    interactiveTilt
                    size='hero'
                  />
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => setSpotlightEntry(null)}
                    className='rounded-full border-white/25 bg-black/60 px-5 text-xs text-white hover:bg-white/15'
                  >
                    <X className='mr-1 size-3.5' aria-hidden='true' />
                    关闭鉴赏
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
