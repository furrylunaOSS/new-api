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

export interface ChristmasGarlandProps {
  className?: string
  compact?: boolean
}

const GARLAND_SPANS = [0, 1, 2, 3, 4, 5, 6, 7] as const

const BULB_CLASSES = [
  'text-primary christmas-bulb-twinkle',
  'text-warning christmas-bulb-twinkle-delayed',
  'text-success christmas-bulb-twinkle-slow',
  'text-primary christmas-bulb-twinkle-delayed',
  'text-warning christmas-bulb-twinkle',
  'text-success christmas-bulb-twinkle-delayed',
  'text-primary christmas-bulb-twinkle-slow',
  'text-warning christmas-bulb-twinkle-slow',
] as const

export function ChristmasGarland(props: ChristmasGarlandProps) {
  return (
    <div
      aria-hidden='true'
      className={cn(
        'christmas-ornament pointer-events-none inset-x-0 overflow-hidden select-none',
        props.compact ? 'h-2.5' : 'h-3.5',
        props.className
      )}
    >
      <svg
        viewBox='0 0 1200 18'
        preserveAspectRatio='none'
        className='size-full'
        fill='none'
      >
        {GARLAND_SPANS.map((span) => {
          const x0 = span * 150
          const xMid = x0 + 75
          const x1 = x0 + 150
          return (
            <path
              key={span}
              d={`M ${x0} 1 Q ${xMid} 13 ${x1} 1`}
              stroke='currentColor'
              className='text-warning/40 dark:text-warning/35'
              strokeWidth='1.15'
            />
          )
        })}

        {GARLAND_SPANS.map((span) => {
          const cx = span * 150 + 75
          const knotX = span * 150
          return (
            <g key={`bulb-${span}`}>
              {/* Pine & holly knot at each suspension point */}
              <circle
                cx={knotX}
                cy={2}
                r={2}
                className='fill-success/75'
              />
              {/* Fairy bulb hanging at the lowest point of the swag */}
              <line
                x1={cx}
                y1={7}
                x2={cx}
                y2={10}
                stroke='currentColor'
                className='text-muted-foreground/45'
                strokeWidth='1.1'
              />
              <ellipse
                cx={cx}
                cy={12.6}
                rx={3.4}
                ry={3.8}
                fill='currentColor'
                className={BULB_CLASSES[span]}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
