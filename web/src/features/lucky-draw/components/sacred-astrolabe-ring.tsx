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
import { cn } from '@/lib/utils'

import type { DrawPhase, LuckyTierConfig } from '../types'

export interface SacredAstrolabeRingProps {
  phase: DrawPhase
  activeTier: LuckyTierConfig
  className?: string
}

const DEGREE_TICKS = Array.from({ length: 36 }, (_, idx) => idx * 10)
const LANTERN_NODES = Array.from({ length: 8 }, (_, idx) => idx * 45)

export function SacredAstrolabeRing(props: SacredAstrolabeRingProps) {
  const isSummoning = props.phase === 'summoning'
  const isRevealed = props.phase === 'revealing' || props.phase === 'revealed'
  const ringColor = isRevealed ? props.activeTier.accentHex : '#f4c766'

  let auraBackground =
    'radial-gradient(circle, rgba(235, 68, 54, 0.2) 0%, rgba(245, 198, 92, 0.08) 46%, transparent 74%)'
  if (isRevealed) {
    auraBackground = `radial-gradient(circle, rgba(${props.activeTier.glowRgb}, 0.36) 0%, rgba(${props.activeTier.secondaryGlowRgb}, 0.16) 50%, transparent 76%)`
  } else if (isSummoning) {
    auraBackground = `radial-gradient(circle, rgba(${props.activeTier.glowRgb}, 0.48) 0%, rgba(255, 210, 96, 0.2) 48%, transparent 74%)`
  }

  let ringOpacityClass = 'opacity-60'
  if (isSummoning) {
    ringOpacityClass = 'opacity-95'
  } else if (isRevealed) {
    ringOpacityClass = 'opacity-85'
  }

  return (
    <div
      aria-hidden='true'
      className={cn(
        'pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none',
        props.className
      )}
    >
      {/* Imperial crimson-gold radial glow */}
      <div
        className='size-[380px] rounded-full blur-3xl transition-all duration-700 sm:size-[490px]'
        style={{
          background: auraBackground,
          transform: isSummoning ? 'scale(1.15)' : 'scale(1)',
        }}
      />

      <svg
        viewBox='0 0 540 540'
        fill='none'
        className={cn(
          'absolute size-[350px] transition-opacity duration-500 sm:size-[480px] md:size-[530px]',
          ringOpacityClass
        )}
        style={{ color: ringColor }}
      >
        {/* Outer Oriental Compass & 8-Palace Nodes */}
        <g className={isSummoning ? 'arcana-ring-cw-fast' : 'arcana-ring-cw'}>
          <circle
            cx='270'
            cy='270'
            r='252'
            stroke='currentColor'
            strokeOpacity='0.32'
            strokeWidth='1.1'
          />
          <circle
            cx='270'
            cy='270'
            r='236'
            stroke='currentColor'
            strokeOpacity='0.22'
            strokeWidth='1'
            strokeDasharray='5 5'
          />
          {DEGREE_TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180
            const r1 = deg % 45 === 0 ? 233 : 243
            const r2 = 252
            return (
              <line
                key={deg}
                x1={270 + Math.cos(rad) * r1}
                y1={270 + Math.sin(rad) * r1}
                x2={270 + Math.cos(rad) * r2}
                y2={270 + Math.sin(rad) * r2}
                stroke='currentColor'
                strokeOpacity={deg % 45 === 0 ? '0.62' : '0.26'}
                strokeWidth={deg % 45 === 0 ? '1.6' : '0.9'}
              />
            )
          })}
          {LANTERN_NODES.map((deg) => {
            const rad = (deg * Math.PI) / 180
            const cx = 270 + Math.cos(rad) * 218
            const cy = 270 + Math.sin(rad) * 218
            return (
              <rect
                key={`diamond-${deg}`}
                x={cx - 3.2}
                y={cy - 3.2}
                width='6.4'
                height='6.4'
                transform={`rotate(45 ${cx} ${cy})`}
                fill='currentColor'
                fillOpacity='0.55'
              />
            )
          })}
        </g>

        {/* Counter-rotating Ancient Coin & Octagonal Palace Caisson Lattice (八角藻井纹) */}
        <g
          className={isSummoning ? 'arcana-ring-ccw-fast' : 'arcana-ring-ccw'}
        >
          <circle
            cx='270'
            cy='270'
            r='190'
            stroke='currentColor'
            strokeOpacity='0.28'
            strokeWidth='1.1'
          />
          <rect
            x='136'
            y='136'
            width='268'
            height='268'
            rx='8'
            stroke='currentColor'
            strokeOpacity='0.22'
            strokeWidth='1.1'
          />
          <rect
            x='136'
            y='136'
            width='268'
            height='268'
            rx='8'
            transform='rotate(45 270 270)'
            stroke='currentColor'
            strokeOpacity='0.26'
            strokeWidth='1.1'
          />
          {/* Ancient coin inner square */}
          <rect
            x='208'
            y='208'
            width='124'
            height='124'
            rx='6'
            stroke='currentColor'
            strokeOpacity='0.24'
            strokeDasharray='6 5'
            strokeWidth='1.1'
          />
        </g>

        {/* Inner Auspicious Eight-Point Star */}
        <g className={isSummoning ? 'arcana-ring-cw-fast' : 'arcana-ring-cw'}>
          <path
            d='M270 158L284 256L382 270L284 284L270 382L256 284L158 270L256 256Z'
            stroke='currentColor'
            strokeOpacity='0.3'
            strokeWidth='1.1'
          />
        </g>
      </svg>
    </div>
  )
}
