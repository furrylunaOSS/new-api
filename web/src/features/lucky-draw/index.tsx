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
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Coins,
  Crown,
  Dices,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { PublicLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { ArcanaFxCanvas } from './components/arcana-fx-canvas'
import { ArcanaTarotCard } from './components/arcana-tarot-card'
import { ArcanaTierCompendium } from './components/arcana-tier-compendium'
import { SacredAstrolabeRing } from './components/sacred-astrolabe-ring'
import {
  getHighestRarityTier,
  LUCKY_TIERS,
  MAJOR_PITY_THRESHOLD,
  MINOR_PITY_THRESHOLD,
  rollBatchWithPity,
} from './constants'
import type {
  BatchCardEntry,
  DrawCount,
  DrawHistoryItem,
  DrawPhase,
  LuckyTierConfig,
  LuckyTierId,
  PityState,
  PityTriggerKind,
} from './types'

const FAN_SLOTS = [
  { index: 0, angle: -17, offsetX: -176, offsetY: 28 },
  { index: 1, angle: -8.5, offsetX: -88, offsetY: 8 },
  { index: 2, angle: 0, offsetX: 0, offsetY: 0 },
  { index: 3, angle: 8.5, offsetX: 88, offsetY: 8 },
  { index: 4, angle: 17, offsetX: 176, offsetY: 28 },
] as const

const MINOR_PITY_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

function buildTierCounts(
  tiers: readonly LuckyTierConfig[]
): Record<LuckyTierId, number> {
  const counts: Record<LuckyTierId, number> = {
    '0.01': 0,
    '0.02': 0,
    '0.3': 0,
    '0.5': 0,
    '0.8': 0,
    '1': 0,
    '3': 0,
    '5': 0,
  }
  for (const t of tiers) {
    counts[t.id] += 1
  }
  return counts
}

export function LuckyDrawPreview() {
  const [phase, setPhase] = useState<DrawPhase>('idle')
  const [drawCount, setDrawCount] = useState<DrawCount>(1)
  const [forceMode, setForceMode] = useState<LuckyTierId | 'random'>('random')
  const [activeTier, setActiveTier] = useState<LuckyTierConfig>(LUCKY_TIERS[7])
  const [batchCards, setBatchCards] = useState<BatchCardEntry[]>([])
  const [spotlightEntry, setSpotlightEntry] = useState<BatchCardEntry | null>(
    null
  )
  const [pityState, setPityState] = useState<PityState>({
    minorCount: 0,
    majorCount: 0,
  })
  const [burstKey, setBurstKey] = useState(0)
  const [displayBalance, setDisplayBalance] = useState(18.8)
  const [recentGain, setRecentGain] = useState<number | null>(null)
  const [history, setHistory] = useState<DrawHistoryItem[]>([])

  const pityRef = useRef<PityState>({ minorCount: 0, majorCount: 0 })
  const pendingNextPityRef = useRef<PityState>({ minorCount: 0, majorCount: 0 })
  const walletBalanceRef = useRef(18.8)
  const timersRef = useRef<number[]>([])
  const balanceAnimRef = useRef<number>(0)
  const settledRef = useRef(false)

  const clearPendingTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer)
    }
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => {
      clearPendingTimers()
      if (balanceAnimRef.current) {
        window.cancelAnimationFrame(balanceAnimRef.current)
      }
    }
  }, [clearPendingTimers])

  const animateBalanceTo = useCallback((fromVal: number, toVal: number) => {
    if (balanceAnimRef.current) {
      window.cancelAnimationFrame(balanceAnimRef.current)
    }
    const start = performance.now()
    const duration = 980
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayBalance(fromVal + (toVal - fromVal) * eased)
      if (progress < 1) {
        balanceAnimRef.current = window.requestAnimationFrame(tick)
      }
    }
    balanceAnimRef.current = window.requestAnimationFrame(tick)
  }, [])

  const finalizeBatchSettlement = useCallback(
    (count: DrawCount, entries: readonly BatchCardEntry[]) => {
      if (settledRef.current) {
        return
      }
      settledRef.current = true
      const tiers = entries.map((e) => e.tier)
      const totalGain = Number(
        tiers.reduce((sum, item) => sum + item.amount, 0).toFixed(2)
      )
      const bestTier = getHighestRarityTier(tiers)
      const pityHits = entries
        .map((e) => e.pityTriggered)
        .filter((k): k is Exclude<PityTriggerKind, null> => k !== null)

      pityRef.current = pendingNextPityRef.current
      setPityState(pendingNextPityRef.current)

      const prevBal = walletBalanceRef.current
      const nextBal = Number((prevBal + totalGain).toFixed(2))
      walletBalanceRef.current = nextBal
      animateBalanceTo(prevBal, nextBal)
      setRecentGain(totalGain)

      const now = new Date()
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
      setHistory((prev) => [
        {
          uid: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          drawCount: count,
          totalAmount: totalGain,
          topTier: bestTier,
          pityHits,
          tierCounts: buildTierCounts(tiers),
          timestamp: timeStr,
        },
        ...prev.slice(0, 11),
      ])
    },
    [animateBalanceTo]
  )

  const startSummon = useCallback(
    (count: DrawCount, explicitTierId?: LuckyTierId) => {
      if (phase === 'summoning') {
        return
      }
      clearPendingTimers()
      settledRef.current = false
      setSpotlightEntry(null)
      setRecentGain(null)
      setDrawCount(count)

      let effectiveForce = forceMode
      if (explicitTierId) {
        effectiveForce = explicitTierId
        setForceMode(explicitTierId)
      }

      const batchOutcome = rollBatchWithPity(
        count,
        pityRef.current,
        effectiveForce
      )
      pendingNextPityRef.current = batchOutcome.nextPity

      const entries: BatchCardEntry[] = batchOutcome.results.map(
        (res, idx) => ({
          slotId: `${Date.now()}-${idx}`,
          tier: res.tier,
          pityTriggered: res.pityTriggered,
          revealed: false,
        })
      )
      const highestTier = getHighestRarityTier(entries.map((e) => e.tier))

      setActiveTier(highestTier)
      setBatchCards(entries)
      setPhase('summoning')

      if (count === 1) {
        const tReveal = window.setTimeout(() => {
          setBatchCards((prev) =>
            prev.map((item) => ({ ...item, revealed: true }))
          )
          setPhase('revealing')
          setBurstKey((prev) => prev + 1)
          finalizeBatchSettlement(1, entries)
        }, 940)

        const tDone = window.setTimeout(() => {
          setPhase('revealed')
        }, 1620)

        timersRef.current.push(tReveal, tDone)
        return
      }

      const tDeal = window.setTimeout(() => {
        setPhase('revealing')
        setBurstKey((prev) => prev + 1)
      }, 900)
      timersRef.current.push(tDeal)

      entries.forEach((entry, idx) => {
        const flipDelay = 1280 + idx * 145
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

      const finishDelay = 1280 + entries.length * 145 + 320
      const tFinish = window.setTimeout(() => {
        setPhase('revealed')
        finalizeBatchSettlement(count, entries)
        if (highestTier.isHighRarity) {
          setBurstKey((prev) => prev + 1)
        }
      }, finishDelay)
      timersRef.current.push(tFinish)
    },
    [clearPendingTimers, finalizeBatchSettlement, forceMode, phase]
  )

  const handleFlipAllInstantly = useCallback(() => {
    clearPendingTimers()
    setBatchCards((prev) => prev.map((item) => ({ ...item, revealed: true })))
    setPhase('revealed')
    setBurstKey((prev) => prev + 1)
    finalizeBatchSettlement(drawCount, batchCards)
  }, [batchCards, clearPendingTimers, drawCount, finalizeBatchSettlement])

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
          setPhase('revealed')
          finalizeBatchSettlement(drawCount, nextCards)
        }
        return
      }
      setSpotlightEntry(target)
    },
    [batchCards, clearPendingTimers, drawCount, finalizeBatchSettlement]
  )

  const handleResetPity = useCallback(() => {
    if (phase === 'summoning') {
      return
    }
    const zero = { minorCount: 0, majorCount: 0 }
    pityRef.current = zero
    pendingNextPityRef.current = zero
    setPityState(zero)
  }, [phase])

  const handleReturnToSpread = useCallback(() => {
    if (phase === 'summoning') {
      return
    }
    clearPendingTimers()
    setSpotlightEntry(null)
    setRecentGain(null)
    setPhase('idle')
  }, [clearPendingTimers, phase])

  const isSummoning = phase === 'summoning'
  const allRevealed =
    batchCards.length > 0 && batchCards.every((item) => item.revealed)
  const batchTotalAmount = batchCards.reduce(
    (sum, item) => sum + item.tier.amount,
    0
  )
  const highRarityHits = batchCards.filter((item) => item.tier.isHighRarity)
  const minorRemaining = MINOR_PITY_THRESHOLD - pityState.minorCount
  const majorRemaining = MAJOR_PITY_THRESHOLD - pityState.majorCount
  const majorPct = Math.min(
    100,
    Math.round((pityState.majorCount / MAJOR_PITY_THRESHOLD) * 100)
  )

  let summoningBannerText = '✦ 祥云聚瑞 · 正在开启新春灵签 ✦'
  if (activeTier.isSupreme) {
    summoningBannerText = '✦ 紫微星动 · 金龙捧日至尊五元神签降临 ✦'
  } else if (drawCount === 10) {
    summoningBannerText = '✦ 十全十美 · 金龙聚瑞开启十连鸿运 ✦'
  } else if (drawCount === 5) {
    summoningBannerText = '✦ 五福临门 · 华灯齐耀开启五连瑞签 ✦'
  }

  return (
    <PublicLayout showMainContainer={false}>
      <div className='relative overflow-hidden'>
        {/* Imperial Vermilion & 24K Gold Backdrop */}
        <div
          aria-hidden='true'
          className='zmeowo-aurora-backdrop pointer-events-none absolute inset-x-0 top-0 h-[780px] [mask-image:linear-gradient(to_bottom,black_58%,transparent_100%)]'
        />
        <div
          aria-hidden='true'
          className='zmeowo-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[620px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_30%,black_25%,transparent_100%)] opacity-65'
        />

        <PageTransition className='relative mx-auto w-full max-w-6xl px-4 pt-20 pb-16 sm:px-6 sm:pt-24 md:pb-24'>
          {/* Festive Spring Header & Live Rolling Balance */}
          <div className='flex flex-col items-center text-center'>
            <div className='border-warning/45 bg-primary/14 text-warning mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase'>
              <Flame className='text-primary size-3.5' aria-hidden='true' />
              <span>ZMEOWO // 新春盛典 · 双保底抽卡送余额预览</span>
            </div>

            <h1 className='font-editorial text-[clamp(1.9rem,4.2vw,2.95rem)] leading-tight font-semibold tracking-tight'>
              绛阙迎春 ·{' '}
              <span className='bg-[linear-gradient(135deg,#ff5545_0%,#ffd659_52%,#e87aff_100%)] bg-clip-text text-transparent'>
                紫微金鲤祈愿
              </span>
            </h1>
            <p className='text-muted-foreground mt-2 max-w-2xl text-xs leading-relaxed sm:text-sm'>
              共设 0.01 ~ 5.0 元八档红包（0.01 与 0.02 元合计占比{' '}
              <strong className='text-foreground'>75%</strong>）。
              <strong className='text-warning'>
                累计 10 抽必出小保底 3.0 元
              </strong>
              ，
              <strong className='text-[#f09eff]'>
                累计 30 抽必出终极大保底 5.0 元
              </strong>
              ！连续点三次「十连抽」即可完整体验小保底与大保底触发。
            </p>

            {/* Rolling Wallet Balance Pill & Director Mode Bar */}
            <div className='mt-5 flex flex-wrap items-center justify-center gap-3'>
              <div className='border-warning/35 bg-card/90 relative inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 shadow-xs backdrop-blur-md'>
                <Coins className='text-warning size-4' aria-hidden='true' />
                <span className='text-muted-foreground text-xs'>
                  体验红包余额
                </span>
                <span className='font-editorial text-foreground text-base font-bold tabular-nums'>
                  ¥{displayBalance.toFixed(2)}
                </span>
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

              {/* Preview Director Bar */}
              <div
                role='group'
                aria-label='预览出签保底切换'
                className='border-border/75 bg-card/80 inline-flex flex-wrap items-center gap-1 rounded-full border p-1 backdrop-blur-md'
              >
                <button
                  type='button'
                  disabled={isSummoning}
                  onClick={() => setForceMode('random')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    forceMode === 'random'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Dices className='size-3.5' aria-hidden='true' />
                  真实概率+保底
                </button>
                {LUCKY_TIERS.map((t) => {
                  const active = forceMode === t.id
                  return (
                    <button
                      key={t.id}
                      type='button'
                      disabled={isSummoning}
                      onClick={() => setForceMode(t.id)}
                      className={cn(
                        'rounded-full px-2 py-1 font-mono text-[11px] font-medium transition-all',
                        active
                          ? 'font-bold text-[#1a0909] shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                      style={{
                        backgroundColor: active ? t.accentHex : undefined,
                      }}
                    >
                      含¥{t.amountLabel}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* ── LIVE DUAL PITY PROGRESS GAUGES (10-PULL 3 RMB & 30-PULL 5 RMB) ── */}
            <div className='border-warning/25 bg-card/70 mt-4 grid w-full max-w-3xl grid-cols-1 gap-3 rounded-2xl border p-3.5 text-left backdrop-blur-md sm:grid-cols-[1fr_1fr_auto] sm:items-center'>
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
                        已垫 <strong className='text-foreground'>{pityState.minorCount}</strong>/{MINOR_PITY_THRESHOLD} · 剩{' '}
                        <strong className='text-warning'>{minorRemaining}</strong> 抽必出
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
                        idx < pityState.minorCount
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
                        已垫 <strong className='text-foreground'>{pityState.majorCount}</strong>/{MAJOR_PITY_THRESHOLD} · 剩{' '}
                        <strong className='text-[#f3a6ff]'>{majorRemaining}</strong> 抽必出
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

              {(pityState.minorCount > 0 || pityState.majorCount > 0) && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  disabled={isSummoning}
                  onClick={handleResetPity}
                  className='text-muted-foreground hover:text-foreground h-8 rounded-full px-2.5 text-[11px]'
                >
                  <RotateCcw className='mr-1 size-3' aria-hidden='true' />
                  重置保底
                </Button>
              )}
            </div>

            {/* ── DAILY TOP-3 CALLERS RECHARGE REBATE CROSS-LINK BANNER ── */}
            <div className='border-warning/35 bg-card/75 mt-3 flex w-full max-w-3xl flex-col items-center justify-between gap-2.5 rounded-2xl border px-4 py-2.5 text-xs backdrop-blur-md sm:flex-row'>
              <div className='flex flex-wrap items-center justify-center gap-2 sm:justify-start'>
                <span className='inline-flex items-center gap-1 rounded-xs border border-[#ffd875]/65 bg-[#b81d18] px-2 py-0.5 font-serif text-[11px] leading-none font-bold tracking-widest text-[#fff3cc]'>
                  <Crown className='size-3 text-[#ffe380]' aria-hidden='true' />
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
          <div className='border-warning/25 bg-card/40 relative mt-6 flex min-h-[560px] flex-col items-center justify-between overflow-hidden rounded-3xl border px-3 py-8 shadow-[0_32px_88px_-26px_rgba(0,0,0,0.62)] backdrop-blur-xs sm:min-h-[640px] sm:px-6 sm:py-10'>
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
                  animate={{ opacity: [0, 0.92, 0], scaleX: [0.3, 1.4, 1.9] }}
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
                    className='relative flex h-[330px] w-full max-w-3xl items-center justify-center sm:h-[360px]'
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
                          onClick={() => startSummon(1)}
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

            {/* ── STAGE ACTION BAR (1-PULL / 5-PULL / 10-PULL) ── */}
            <div className='relative z-30 mt-5 flex w-full flex-col items-center justify-center gap-3 text-center'>
              {isSummoning && (
                <p className='font-editorial text-warning animate-pulse text-sm font-semibold tracking-widest'>
                  {summoningBannerText}
                </p>
              )}

              {phase === 'revealing' && drawCount > 1 && !allRevealed && (
                <div className='flex items-center gap-3'>
                  <span className='font-editorial text-warning text-xs tracking-wider sm:text-sm'>
                    灵签逐张揭晓中（高稀有度与保底大奖泛流光预警）…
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
                    共获赠{' '}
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
                      onClick={() => startSummon(1)}
                      className='border-primary/45 bg-background/70 hover:bg-primary/14 h-11 rounded-full px-5 text-xs font-semibold sm:px-6 sm:text-sm'
                    >
                      <Sparkles
                        className='text-primary mr-1.5 size-4'
                        aria-hidden='true'
                      />
                      单抽 · 求取一签
                    </Button>

                    <Button
                      onClick={() => startSummon(5)}
                      className='h-11 rounded-full bg-[linear-gradient(135deg,#c9241d_0%,#e64833_100%)] px-6 text-xs font-semibold text-[#fff9eb] shadow-[0_10px_28px_-8px_rgba(230,62,48,0.6)] hover:opacity-95 sm:px-7 sm:text-sm'
                    >
                      <Flame
                        className='mr-1.5 size-4 text-[#ffe082]'
                        aria-hidden='true'
                      />
                      五连抽 · 五福临门
                    </Button>

                    <Button
                      onClick={() => startSummon(10)}
                      className='h-11 rounded-full border border-[#ffe28a]/55 bg-[linear-gradient(135deg,#b81914_0%,#e33b2b_46%,#d48817_100%)] px-6 text-xs font-bold text-[#fffbe8] shadow-[0_12px_34px_-6px_rgba(245,175,56,0.58)] hover:opacity-95 sm:px-8 sm:text-sm'
                    >
                      <Crown
                        className='mr-1.5 size-4 text-[#fff0a6]'
                        aria-hidden='true'
                      />
                      十连抽 · 必含小保底
                    </Button>

                    {phase !== 'idle' && (
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={handleReturnToSpread}
                        className='text-muted-foreground hover:text-foreground h-10 rounded-full px-3.5 text-xs'
                      >
                        <Layers className='mr-1 size-3.5' aria-hidden='true' />
                        返回扇形牌阵
                      </Button>
                    )}
                  </div>
                )}
            </div>
          </div>

          <ArcanaTierCompendium
            disabled={isSummoning}
            selectedForceTier={forceMode}
            history={history}
            onSummonTier={(tierId) => startSummon(1, tierId)}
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
                  variant='outline'
                  size='sm'
                  onClick={() => setSpotlightEntry(null)}
                  className='rounded-full border-white/25 bg-black/60 px-5 text-xs text-white hover:bg-black/80'
                >
                  <X className='mr-1 size-3.5' aria-hidden='true' />
                  关闭 3D 签面鉴赏（移动鼠标可倾斜流光）
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PublicLayout>
  )
}
