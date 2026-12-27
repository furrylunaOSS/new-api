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

export interface SpringLanternGarlandProps {
  className?: string
  compact?: boolean
}

const LANTERN_SPANS = [0, 1, 2, 3, 4, 5, 6, 7] as const

const LANTERN_SWAY_CLASSES = [
  'spring-lantern-sway',
  'spring-lantern-sway-delayed',
  'spring-lantern-sway',
  'spring-lantern-sway-delayed',
  'spring-lantern-sway',
  'spring-lantern-sway-delayed',
  'spring-lantern-sway',
  'spring-lantern-sway-delayed',
] as const

export function SpringLanternGarland(props: SpringLanternGarlandProps) {
  return (
    <div
      aria-hidden='true'
      className={cn(
        'spring-ornament pointer-events-none inset-x-0 overflow-hidden select-none',
        props.compact ? 'h-4' : 'h-5',
        props.className
      )}
    >
      <svg
        viewBox='0 0 1200 26'
        preserveAspectRatio='none'
        className='size-full'
        fill='none'
      >
        {/* Draped golden silk festoon cord */}
        {LANTERN_SPANS.map((span) => {
          const x0 = span * 150
          const xMid = x0 + 75
          const x1 = x0 + 150
          return (
            <path
              key={span}
              d={`M ${x0} 1.5 Q ${xMid} 11.5 ${x1} 1.5`}
              stroke='#f2c464'
              strokeOpacity='0.52'
              strokeWidth='1.15'
            />
          )
        })}

        {/* Swaying Imperial Palace Lanterns & Golden Tassels */}
        {LANTERN_SPANS.map((span) => {
          const cx = span * 150 + 75
          const knotX = span * 150
          return (
            <g key={`lantern-${span}`}>
              <rect
                x={knotX - 2.2}
                y={0.8}
                width={4.4}
                height={4.4}
                transform={`rotate(45 ${knotX} 3)`}
                fill='#e63b32'
                stroke='#f7cf75'
                strokeWidth='0.7'
              />
              <g
                className={LANTERN_SWAY_CLASSES[span]}
                style={{ transformOrigin: `${cx}px 6px` }}
              >
                <line
                  x1={cx}
                  y1={6}
                  x2={cx}
                  y2={9.2}
                  stroke='#f5cb6e'
                  strokeWidth='1.1'
                />
                <rect
                  x={cx - 3.2}
                  y={9}
                  width={6.4}
                  height={1.5}
                  rx={0.6}
                  fill='#f7d179'
                />
                <ellipse
                  cx={cx}
                  cy={14}
                  rx={6.4}
                  ry={4.6}
                  fill='#e6372e'
                  stroke='#f7cf75'
                  strokeWidth='0.9'
                />
                <ellipse
                  cx={cx}
                  cy={14}
                  rx={2.8}
                  ry={3.2}
                  fill='#ffe28a'
                  fillOpacity='0.78'
                />
                <rect
                  x={cx - 2.8}
                  y={18.2}
                  width={5.6}
                  height={1.4}
                  rx={0.5}
                  fill='#f7d179'
                />
                <line
                  x1={cx}
                  y1={19.6}
                  x2={cx}
                  y2={24.5}
                  stroke='#f2b84b'
                  strokeWidth='1.2'
                />
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
