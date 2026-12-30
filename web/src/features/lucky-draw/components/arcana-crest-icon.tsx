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
import type { LuckyTierId } from '../types'

export interface ArcanaCrestIconProps {
  tierId: LuckyTierId
  accentHex: string
  secondaryHex: string
  className?: string
}

export function ArcanaCrestIcon(props: ArcanaCrestIconProps) {
  const gradId = `spring-crest-grad-${props.tierId.replace('.', '_')}`

  return (
    <svg
      viewBox='0 0 120 120'
      fill='none'
      aria-hidden='true'
      className={props.className}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1='16'
          y1='14'
          x2='104'
          y2='106'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor={props.secondaryHex} />
          <stop offset='52%' stopColor={props.accentHex} />
          <stop offset='100%' stopColor={props.secondaryHex} />
        </linearGradient>
      </defs>

      {/* Outer auspicious octagonal & coin halo */}
      <circle
        cx='60'
        cy='60'
        r='50'
        stroke={`url(#${gradId})`}
        strokeOpacity='0.4'
        strokeWidth='1.15'
      />
      <circle
        cx='60'
        cy='60'
        r='43'
        stroke={`url(#${gradId})`}
        strokeOpacity='0.28'
        strokeDasharray='4 4'
        strokeWidth='1'
      />

      {/* Tier 0.01: 瑞雪压枝 (Oriental Window Lattice & Frost Snow Bud) */}
      {props.tierId === '0.01' && (
        <g stroke={`url(#${gradId})`} strokeLinecap='round' strokeLinejoin='round'>
          <rect
            x='39'
            y='39'
            width='42'
            height='42'
            rx='4'
            transform='rotate(45 60 60)'
            fill={props.accentHex}
            fillOpacity='0.14'
            strokeWidth='1.7'
          />
          <path d='M60 32V88M32 60H88M41 41L79 79M79 41L41 79' strokeWidth='1.5' />
          <circle
            cx='60'
            cy='60'
            r='7.5'
            fill={props.secondaryHex}
            fillOpacity='0.35'
            strokeWidth='1.6'
          />
        </g>
      )}

      {/* Tier 0.02: 爆竹迎新 (Twin Hanging Festive Firecrackers & Sparks) */}
      {props.tierId === '0.02' && (
        <g>
          <path
            d='M60 24V34M60 34L48 42M60 34L72 42'
            stroke={props.secondaryHex}
            strokeWidth='1.8'
            strokeLinecap='round'
          />
          <rect
            x='40'
            y='43'
            width='14'
            height='34'
            rx='3.5'
            transform='rotate(-8 47 60)'
            fill='#d93f36'
            fillOpacity='0.38'
            stroke={`url(#${gradId})`}
            strokeWidth='2'
          />
          <rect
            x='66'
            y='43'
            width='14'
            height='34'
            rx='3.5'
            transform='rotate(8 73 60)'
            fill='#d93f36'
            fillOpacity='0.38'
            stroke={`url(#${gradId})`}
            strokeWidth='2'
          />
          <path
            d='M60 20L61.8 25L66.8 26.8L61.8 28.6L60 33.6L58.2 28.6L53.2 26.8L58.2 25Z'
            fill={props.secondaryHex}
          />
          <circle cx='47' cy='84' r='2' fill={props.secondaryHex} />
          <circle cx='73' cy='84' r='2' fill={props.secondaryHex} />
        </g>
      )}

      {/* Tier 0.3: 红梅报春 (Blooming 5-Petal Plum Blossom & Jade Stamen) */}
      {props.tierId === '0.3' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={60 + Math.cos(((deg - 90) * Math.PI) / 180) * 16}
              cy={60 + Math.sin(((deg - 90) * Math.PI) / 180) * 16}
              r='12.5'
              fill='#e84a48'
              fillOpacity='0.26'
              stroke={`url(#${gradId})`}
              strokeWidth='1.85'
            />
          ))}
          <circle
            cx='60'
            cy='60'
            r='7.5'
            fill={props.secondaryHex}
            fillOpacity='0.35'
            stroke={props.secondaryHex}
            strokeWidth='1.6'
          />
          {[36, 108, 180, 252, 324].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180
            return (
              <line
                key={`stamen-${deg}`}
                x1={60 + Math.cos(rad) * 7.5}
                y1={60 + Math.sin(rad) * 7.5}
                x2={60 + Math.cos(rad) * 16}
                y2={60 + Math.sin(rad) * 16}
                stroke={props.secondaryHex}
                strokeWidth='1.4'
                strokeLinecap='round'
              />
            )
          })}
        </g>
      )}

      {/* Tier 0.5: 金桔如意 (Auspicious Cloud Ruyi & Twin Golden Kumquats) */}
      {props.tierId === '0.5' && (
        <g>
          {/* Auspicious cloud head */}
          <path
            d='M40 50C40 41 48 34 60 34C72 34 80 41 80 50C80 56 75 60 69 60H51C45 60 40 56 40 50Z'
            fill={props.accentHex}
            fillOpacity='0.22'
            stroke={`url(#${gradId})`}
            strokeWidth='2.1'
          />
          <path
            d='M50 49C53 44 67 44 70 49'
            stroke={props.secondaryHex}
            strokeWidth='1.8'
            strokeLinecap='round'
          />
          {/* Twin golden kumquats */}
          <circle
            cx='49'
            cy='73'
            r='10.5'
            fill={props.accentHex}
            fillOpacity='0.3'
            stroke={`url(#${gradId})`}
            strokeWidth='2'
          />
          <circle
            cx='71'
            cy='73'
            r='10.5'
            fill={props.accentHex}
            fillOpacity='0.3'
            stroke={`url(#${gradId})`}
            strokeWidth='2'
          />
          <path
            d='M60 60V66M60 63L52 59M60 63L68 59'
            stroke='#68d89e'
            strokeWidth='1.8'
            strokeLinecap='round'
          />
        </g>
      )}

      {/* Tier 0.8: 琉璃宫灯 (Imperial Hexagonal Palace Lantern & Silk Tassels) */}
      {props.tierId === '0.8' && (
        <g>
          <line
            x1='60'
            y1='20'
            x2='60'
            y2='30'
            stroke={props.secondaryHex}
            strokeWidth='2'
          />
          <path
            d='M44 33H76L70 28H50L44 33Z'
            fill={props.secondaryHex}
            fillOpacity='0.5'
            stroke={props.secondaryHex}
            strokeWidth='1.5'
          />
          <rect
            x='37'
            y='34'
            width='46'
            height='38'
            rx='14'
            fill={props.accentHex}
            fillOpacity='0.26'
            stroke={`url(#${gradId})`}
            strokeWidth='2.2'
          />
          <ellipse
            cx='60'
            cy='53'
            rx='11'
            ry='18'
            stroke={props.secondaryHex}
            strokeOpacity='0.75'
            strokeWidth='1.4'
          />
          <circle cx='60' cy='53' r='4.5' fill='#fff0b3' />
          <rect
            x='47'
            y='72'
            width='26'
            height='4'
            rx='1.5'
            fill={props.secondaryHex}
          />
          <path
            d='M54 76V93M60 76V97M66 76V93'
            stroke={props.accentHex}
            strokeWidth='2'
            strokeLinecap='round'
          />
        </g>
      )}

      {/* Tier 1.0 (SSR): 锦鲤跃金 (24K Golden Yuanbao Ingot & Leaping Koi Waves) */}
      {props.tierId === '1' && (
        <g>
          {/* Radiant golden star above ingot */}
          <path
            d='M60 20L63 29L72 32L63 35L60 44L57 35L48 32L57 29Z'
            fill={props.secondaryHex}
          />
          {/* 24K Gold Yuanbao Boat */}
          <path
            d='M28 54C36 60 84 60 92 54L82 77C77 83 43 83 38 77L28 54Z'
            fill={props.secondaryHex}
            fillOpacity='0.34'
            stroke={`url(#${gradId})`}
            strokeWidth='2.3'
            strokeLinejoin='round'
          />
          <ellipse
            cx='60'
            cy='54'
            rx='16'
            ry='8.5'
            fill='#fff0a8'
            fillOpacity='0.5'
            stroke={props.secondaryHex}
            strokeWidth='2'
          />
          {/* Auspicious Koi Wave Scrolls */}
          <path
            d='M28 87C38 82 48 91 60 86C72 91 82 82 92 87'
            stroke={props.accentHex}
            strokeWidth='2.1'
            strokeLinecap='round'
          />
        </g>
      )}

      {/* Tier 3.0 (UR): 瑞狮献瑞 (Imperial Festive Crown, Lucky Fu Diamond & Firework Halo) */}
      {props.tierId === '3' && (
        <g>
          {/* Rotated Fu Lucky Diamond Backdrop */}
          <rect
            x='37'
            y='37'
            width='46'
            height='46'
            rx='5'
            transform='rotate(45 60 60)'
            fill={props.secondaryHex}
            fillOpacity='0.28'
            stroke={`url(#${gradId})`}
            strokeWidth='2.2'
          />
          {/* Crowned Lion / Imperial Diadem Crest */}
          <path
            d='M34 73L30 49L46 58L60 38L74 58L90 49L86 73H34Z'
            fill={props.accentHex}
            fillOpacity='0.38'
            stroke='#fff3b8'
            strokeWidth='2.2'
            strokeLinejoin='round'
          />
          <circle cx='30' cy='46' r='3.2' fill='#fff7cf' />
          <circle cx='60' cy='35' r='4' fill='#fff7cf' />
          <circle cx='90' cy='46' r='3.2' fill='#fff7cf' />
          <circle cx='51' cy='64' r='2.8' fill='#fff7cf' />
          <circle cx='69' cy='64' r='2.8' fill='#fff7cf' />
          <path
            d='M40 80H80'
            stroke='#fff3b8'
            strokeWidth='2.6'
            strokeLinecap='round'
          />
          {/* Corner firework sparkles */}
          <path
            d='M60 15L62 21L68 23L62 25L60 31L58 25L52 23L58 21Z'
            fill='#fff5be'
          />
        </g>
      )}

      {/* Tier 5.0 (Supreme SP): 紫微龙腾 (Imperial Dragon Pearl, Soaring Wings & Celestial Diadem) */}
      {props.tierId === '5' && (
        <g>
          {/* Eight-point Ziwei Imperial Starburst */}
          <path
            d='M60 14L65 44L95 49L67 60L84 84L60 69L36 84L53 60L25 49L55 44Z'
            fill={props.secondaryHex}
            fillOpacity='0.24'
            stroke={`url(#${gradId})`}
            strokeWidth='1.7'
            strokeLinejoin='round'
          />
          {/* Soaring Dragon-Wing Cloud Horns */}
          <path
            d='M24 62C28 44 40 36 48 44C42 48 40 56 45 64M96 62C92 44 80 36 72 44C78 48 80 56 75 64'
            stroke='#fff3b5'
            strokeWidth='2.3'
            strokeLinecap='round'
          />
          {/* Blazing 24K Dragon Pearl Core */}
          <circle
            cx='60'
            cy='56'
            r='15'
            fill={props.accentHex}
            fillOpacity='0.42'
            stroke='#fff9d6'
            strokeWidth='2.4'
          />
          <circle cx='60' cy='56' r='7.5' fill='#fffbe6' />
          {/* Imperial Palace Altar Base */}
          <path
            d='M35 83L42 75H78L85 83H35Z'
            fill={props.accentHex}
            fillOpacity='0.45'
            stroke='#fff3b5'
            strokeWidth='2'
            strokeLinejoin='round'
          />
          <path
            d='M30 89H90'
            stroke='#fff9d2'
            strokeWidth='2.6'
            strokeLinecap='round'
          />
        </g>
      )}
    </svg>
  )
}
