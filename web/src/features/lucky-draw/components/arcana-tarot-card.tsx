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
import { Sparkles } from 'lucide-react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react'
import type { PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import type { LuckyTierConfig, PityTriggerKind } from '../types'
import { ArcanaCrestIcon } from './arcana-crest-icon'

export type TarotCardSize = 'hero' | 'fan' | 'batch5' | 'batch10'

export interface ArcanaTarotCardProps {
  tier: LuckyTierConfig
  pityTriggered?: PityTriggerKind
  flipped: boolean
  interactiveTilt?: boolean
  charging?: boolean
  teaserGlow?: boolean
  size?: TarotCardSize
  onClick?: () => void
  ariaLabel?: string
  className?: string
}

function getCardSizeClasses(size: TarotCardSize): string {
  if (size === 'fan') {
    return 'h-[236px] w-[156px] sm:h-[276px] sm:w-[182px]'
  }
  if (size === 'batch5') {
    return 'h-[258px] w-[168px] sm:h-[296px] sm:w-[192px]'
  }
  if (size === 'batch10') {
    return 'h-[214px] w-[142px] sm:h-[238px] sm:w-[158px]'
  }
  return 'h-[416px] w-[276px] sm:h-[452px] sm:w-[300px]'
}

export function ArcanaTarotCard(props: ArcanaTarotCardProps) {
  const size = props.size ?? 'hero'
  const isHero = size === 'hero'
  const isCompactBatch = size === 'batch10' || size === 'batch5'

  const rotateXRaw = useMotionValue(0)
  const rotateYRaw = useMotionValue(0)
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(35)

  const rotateX = useSpring(rotateXRaw, { stiffness: 250, damping: 22 })
  const rotateY = useSpring(rotateYRaw, { stiffness: 250, damping: 22 })

  const holoSpotlight = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,248,220,0.36) 0%, rgba(${props.tier.glowRgb},0.24) 34%, transparent 68%)`

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!props.interactiveTilt) {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / Math.max(1, rect.width)
    const py = (event.clientY - rect.top) / Math.max(1, rect.height)
    rotateXRaw.set((0.5 - py) * 18)
    rotateYRaw.set((px - 0.5) * 20)
    glareX.set(Math.round(px * 100))
    glareY.set(Math.round(py * 100))
  }

  const handlePointerLeave = () => {
    rotateXRaw.set(0)
    rotateYRaw.set(0)
    glareX.set(50)
    glareY.set(35)
  }

  let flipTargetAngle = 0
  if (props.flipped) {
    flipTargetAngle = isHero ? 540 : 180
  }

  let flipDuration = 0.45
  if (props.flipped) {
    flipDuration = isHero ? 1.02 : 0.68
  }

  const isFourDigitAmount = props.tier.amountLabel.length >= 4
  let crestSizeClass = 'size-28 sm:size-32'
  let amountTextClass = isFourDigitAmount
    ? 'text-4xl sm:text-[46px]'
    : 'text-5xl sm:text-[54px]'
  let titleTextClass = 'mt-1.5 text-lg'
  if (size === 'batch10') {
    crestSizeClass = 'size-14 sm:size-16'
    amountTextClass = isFourDigitAmount
      ? 'text-xl sm:text-2xl'
      : 'text-2xl sm:text-[28px]'
    titleTextClass = 'mt-0.5 text-xs sm:text-[13px]'
  } else if (size === 'batch5') {
    crestSizeClass = 'size-18 sm:size-21'
    amountTextClass = isFourDigitAmount
      ? 'text-2xl sm:text-3xl'
      : 'text-3xl sm:text-4xl'
    titleTextClass = 'mt-1 text-sm'
  }
  let backGlowClass = ''
  if (props.charging) {
    backGlowClass =
      'shadow-[0_0_58px_rgba(255,205,92,0.68)] ring-2 ring-[#ffe082]/85'
  } else if (props.teaserGlow && props.tier.isSupreme) {
    backGlowClass =
      'shadow-[0_0_60px_rgba(255,224,102,0.95),0_0_26px_rgba(232,107,255,0.75)] ring-2 ring-[#fff3a8]'
  } else if (props.teaserGlow && props.tier.isCelestial) {
    backGlowClass =
      'shadow-[0_0_46px_rgba(255,216,79,0.85)] ring-2 ring-[#ffd84f]'
  } else if (props.teaserGlow && props.tier.isHighRarity) {
    backGlowClass =
      'shadow-[0_0_36px_rgba(255,74,58,0.75)] ring-2 ring-[#ff6a4d]'
  } else if (props.teaserGlow && props.tier.rank >= 5) {
    backGlowClass =
      'shadow-[0_0_26px_rgba(244,100,138,0.52)] ring-1 ring-[#f4648a]/80'
  }

  let cardSurfaceBg =
    'bg-[linear-gradient(165deg,#2b0b0d_0%,#16080a_54%,#230d12_100%)]'
  if (props.tier.isSupreme) {
    cardSurfaceBg =
      'bg-[linear-gradient(160deg,#38102a_0%,#1e0914_48%,#2f1808_100%)]'
  }

  let amountGradient = `linear-gradient(135deg, #fffdf2 0%, ${props.tier.secondaryHex} 48%, ${props.tier.accentHex} 100%)`
  if (props.tier.isSupreme) {
    amountGradient =
      'linear-gradient(135deg, #ffffff 0%, #ffe675 32%, #ff73c6 68%, #7af7d4 100%)'
  } else if (props.tier.isCelestial) {
    amountGradient =
      'linear-gradient(135deg, #fffbe0 0%, #ffd84f 40%, #ff7b54 78%, #ffe89e 100%)'
  }

  let pityBadgeText = ''
  if (props.pityTriggered === 'major') {
    pityBadgeText = '三十抽大保底必出'
  } else if (props.pityTriggered === 'minor') {
    pityBadgeText = '十抽小保底必出'
  }

  return (
    <div
      className={cn(
        'relative select-none [perspective:1400px]',
        getCardSizeClasses(size),
        props.onClick && 'cursor-pointer',
        props.className
      )}
      onClick={props.onClick}
      onKeyDown={(event) => {
        if (props.onClick && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          props.onClick()
        }
      }}
      role={props.onClick ? 'button' : undefined}
      tabIndex={props.onClick ? 0 : undefined}
      aria-label={props.ariaLabel}
    >
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: props.interactiveTilt ? rotateX : 0,
          rotateY: props.interactiveTilt ? rotateY : 0,
          transformStyle: 'preserve-3d',
        }}
        className='relative size-full'
      >
        <motion.div
          animate={{
            rotateY: flipTargetAngle,
          }}
          transition={{
            duration: flipDuration,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformStyle: 'preserve-3d' }}
          className='relative size-full'
        >
          {/* ── CARD BACK: Imperial Vermilion Brocade & 24K Gold Seal ── */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className={cn(
              'absolute inset-0 overflow-hidden rounded-2xl border border-[#f5cc70]/55 bg-[linear-gradient(160deg,#6e1111_0%,#3c0708_54%,#1f0507_100%)] p-2 shadow-[0_22px_52px_-16px_rgba(0,0,0,0.78)] transition-shadow duration-300',
              backGlowClass
            )}
          >
            <div
              aria-hidden='true'
              className='arcana-foil-sweep pointer-events-none absolute inset-y-0 w-20 bg-[linear-gradient(90deg,transparent,rgba(255,222,138,0.25),transparent)]'
            />

            <div className='relative flex size-full flex-col items-center justify-between rounded-xl border border-[#f5cc70]/42 p-2.5'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-1.5 rounded-lg border border-dashed border-[#f5cc70]/25'
              />
              {/* Subtle brocade gold dot-coin pattern */}
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-2 opacity-22'
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(248,210,118,0.6) 1px, transparent 1px)',
                  backgroundSize: '13px 13px',
                }}
              />

              <span className='font-mono text-[8px] tracking-[0.24em] text-[#f8d788]/80 uppercase sm:text-[9px]'>
                ZMEOWO · 新春瑞签
              </span>

              {/* Central Lucky Fu Diamond & Cat-Ear Yuanbao Crest */}
              <div className='relative flex items-center justify-center'>
                <div className='absolute size-20 rounded-full bg-[#ffd66b]/15 blur-xl' />
                <svg
                  viewBox='0 0 100 100'
                  fill='none'
                  aria-hidden='true'
                  className={isHero ? 'size-28' : 'size-16'}
                >
                  <circle
                    cx='50'
                    cy='50'
                    r='44'
                    stroke='#f5cc70'
                    strokeOpacity='0.52'
                    strokeWidth='1.1'
                  />
                  <rect
                    x='24'
                    y='24'
                    width='52'
                    height='52'
                    rx='4'
                    transform='rotate(45 50 50)'
                    fill='#8c1414'
                    fillOpacity='0.55'
                    stroke='#f7d583'
                    strokeWidth='1.3'
                  />
                  <path
                    d='M34 62V38L42.5 45.5L50 41.5L57.5 45.5L66 38V62'
                    stroke='#ffe39c'
                    strokeWidth='2.5'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <circle cx='42.5' cy='53' r='2.1' fill='#ffd866' />
                  <circle cx='57.5' cy='53' r='2.1' fill='#ffd866' />
                </svg>
              </div>

              <span className='font-editorial text-[10px] tracking-[0.22em] text-[#f8d788]/85'>
                ✦ 迎 春 祈 福 ✦
              </span>
            </div>
          </div>

          {/* ── CARD FRONT: Gilded Oriental Fortune Face ── */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              boxShadow: `0 24px 68px -15px rgba(${props.tier.glowRgb}, 0.56), 0 0 0 1px ${props.tier.accentHex}75`,
            }}
            className={cn(
              'absolute inset-0 overflow-hidden rounded-2xl text-[#fdf6e7]',
              cardSurfaceBg,
              isCompactBatch ? 'p-2' : 'p-3'
            )}
          >
            {props.tier.isHighRarity && (
              <div
                aria-hidden='true'
                className='auto-group-flow-border pointer-events-none absolute inset-0 rounded-2xl opacity-95'
              />
            )}

            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-52'
              style={{
                background: props.tier.isCelestial
                  ? 'radial-gradient(ellipse 88% 62% at 50% 24%, rgba(255,216,79,0.48), rgba(255,68,54,0.28) 52%, transparent 100%)'
                  : `radial-gradient(ellipse 80% 58% at 50% 24%, rgba(${props.tier.glowRgb}, 0.38), transparent 78%)`,
              }}
            />

            <motion.div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 z-20 mix-blend-screen'
              style={{ background: holoSpotlight }}
            />

            <div
              aria-hidden='true'
              className='arcana-foil-sweep pointer-events-none absolute inset-y-0 z-20 w-20 bg-[linear-gradient(90deg,transparent,rgba(255,242,195,0.2),transparent)]'
            />

            {/* Inner gilded lattice frame */}
            <div
              className={cn(
                'relative z-10 flex size-full flex-col justify-between rounded-xl border',
                isCompactBatch ? 'p-2.5' : 'p-4'
              )}
              style={{ borderColor: `${props.tier.accentHex}66` }}
            >
              {/* Chinese fretwork corners */}
              <span
                aria-hidden='true'
                className='pointer-events-none absolute top-1 left-1 size-2 border-t border-l'
                style={{ borderColor: props.tier.secondaryHex }}
              />
              <span
                aria-hidden='true'
                className='pointer-events-none absolute top-1 right-1 size-2 border-t border-r'
                style={{ borderColor: props.tier.secondaryHex }}
              />
              <span
                aria-hidden='true'
                className='pointer-events-none absolute bottom-1 left-1 size-2 border-b border-l'
                style={{ borderColor: props.tier.secondaryHex }}
              />
              <span
                aria-hidden='true'
                className='pointer-events-none absolute right-1 bottom-1 size-2 border-r border-b'
                style={{ borderColor: props.tier.secondaryHex }}
              />

              {/* Header: Traditional Red Cinnabar Seal Stamp + Rarity */}
              <div className='flex items-center justify-between gap-1'>
                <span className='inline-flex items-center justify-center rounded-xs border border-[#ffd875]/60 bg-[#b81d18] px-1.5 py-0.5 font-serif text-[10px] leading-none font-bold tracking-widest text-[#fff3cc] shadow-xs'>
                  {props.tier.sealText}
                </span>
                <span
                  className='inline-flex items-center gap-0.5 truncate rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider sm:text-[10px]'
                  style={{
                    borderColor: `${props.tier.accentHex}88`,
                    backgroundColor: `rgba(${props.tier.glowRgb}, 0.2)`,
                    color: props.tier.secondaryHex,
                  }}
                >
                  <Sparkles className='size-2.5 shrink-0' aria-hidden='true' />
                  <span className='truncate'>{props.tier.rarityTag}</span>
                </span>
              </div>

              {/* Center Crest + Metallic Quota */}
              <div className='my-auto flex flex-col items-center text-center'>
                <ArcanaCrestIcon
                  tierId={props.tier.id}
                  accentHex={props.tier.accentHex}
                  secondaryHex={props.tier.secondaryHex}
                  className={cn(
                    'drop-shadow-[0_0_16px_rgba(255,220,130,0.32)]',
                    crestSizeClass
                  )}
                />

                <div className='mt-1 flex items-baseline justify-center gap-0.5'>
                  <span
                    className={cn(
                      'font-editorial font-semibold',
                      isCompactBatch ? 'text-xs' : 'text-lg'
                    )}
                    style={{ color: props.tier.secondaryHex }}
                  >
                    +¥
                  </span>
                  <span
                    className={cn(
                      'font-editorial bg-clip-text font-bold tracking-tight text-transparent tabular-nums drop-shadow-[0_3px_16px_rgba(255,205,95,0.35)]',
                      amountTextClass
                    )}
                    style={{
                      backgroundImage: amountGradient,
                    }}
                  >
                    {props.tier.amountLabel}
                  </span>
                  <span
                    className={cn(
                      'font-medium text-[#fdf6e7]/75',
                      isCompactBatch ? 'text-[10px]' : 'text-xs'
                    )}
                  >
                    元
                  </span>
                </div>

                <h3
                  className={cn(
                    'font-editorial font-semibold tracking-wider text-[#fff8eb]',
                    titleTextClass
                  )}
                >
                  {props.tier.cardName}
                </h3>
                {pityBadgeText && (
                  <span className='mt-0.5 inline-flex items-center rounded-full border border-[#ffe47a]/65 bg-[#b81d18]/85 px-2 py-0.5 font-mono text-[9px] font-bold text-[#fff5c4]'>
                    ✦ {pityBadgeText}
                  </span>
                )}
                {!isCompactBatch && !pityBadgeText && (
                  <p className='font-mono text-[9px] tracking-[0.22em] text-[#fdf6e7]/45 uppercase'>
                    {props.tier.cardSubtitle}
                  </p>
                )}
              </div>

              {/* Footer Blessing (Full verse on Hero, compact rarity motto on Batch) */}
              {isHero ? (
                <div className='border-t border-[#ffd88a]/16 pt-3 text-center'>
                  <p className='font-editorial text-xs leading-relaxed text-[#f8efe0]/88'>
                    「{props.tier.verse}」
                  </p>
                  <div className='mt-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-[#fdf6e7]/45 uppercase'>
                    <span>ZMEOWO 新春红包</span>
                    <span>余额 +¥{props.tier.amount.toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className='border-t border-[#ffd88a]/14 pt-1.5 text-center'>
                  <span className='font-editorial block truncate text-[10px] text-[#f8e6c2]/75'>
                    {props.tier.rarityTitle} · 点击鉴赏
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
