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
import { History, Play, Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

import { LUCKY_TIERS } from '../constants'
import type { DrawHistoryItem, LuckyTierId } from '../types'
import { ArcanaCrestIcon } from './arcana-crest-icon'

export interface ArcanaTierCompendiumProps {
  disabled?: boolean
  selectedForceTier: LuckyTierId | 'random'
  history: readonly DrawHistoryItem[]
  onSummonTier: (tierId: LuckyTierId) => void
}

function getDrawCountLabel(count: 1 | 5 | 10): string {
  if (count === 10) {
    return '十连开运'
  }
  if (count === 5) {
    return '五连祈福'
  }
  return '单签祈福'
}

export function ArcanaTierCompendium(props: ArcanaTierCompendiumProps) {
  const totalPulls = props.history.reduce(
    (sum, item) => sum + item.drawCount,
    0
  )
  const totalWon = props.history.reduce(
    (sum, item) => sum + item.totalAmount,
    0
  )

  return (
    <div className='mt-12 space-y-8'>
      {/* 8-Tier Symmetrical 2x4 Spring Festival Fortune Gallery */}
      <div>
        <div className='mb-4 flex flex-wrap items-end justify-between gap-2'>
          <div>
            <p className='text-primary font-mono text-[11px] font-medium tracking-[0.18em] uppercase'>
              SPRING FORTUNE COMPENDIUM // 8 TIERS & DUAL PITY
            </p>
            <h2 className='font-editorial text-lg font-semibold tracking-tight sm:text-xl'>
              新春八档祥瑞灵签图鉴与双保底规则
            </h2>
          </div>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='border-border/75 bg-card/80 text-muted-foreground rounded-full border px-3 py-1 font-mono text-[11px]'>
              基础签（¥0.01 + ¥0.02）<strong className='text-foreground'>75%</strong>
            </span>
            <span className='border-warning/35 bg-warning/10 text-warning rounded-full border px-3 py-1 font-mono text-[11px]'>
              累计 10 抽必出 <strong>¥3.0</strong> · 累计 30 抽必出 <strong>¥5.0</strong>
            </span>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {LUCKY_TIERS.map((tier) => {
            const isPinned = props.selectedForceTier === tier.id
            let pityRuleBadge = ''
            if (tier.id === '5') {
              pityRuleBadge = '30抽大保底'
            } else if (tier.id === '3') {
              pityRuleBadge = '10抽小保底'
            }

            return (
              <button
                key={tier.id}
                type='button'
                disabled={props.disabled}
                onClick={() => props.onSummonTier(tier.id)}
                className={cn(
                  'bg-card/85 hover:bg-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 disabled:pointer-events-none disabled:opacity-60',
                  tier.isSupreme && 'border-[#ffe46b]/55 bg-[linear-gradient(155deg,rgba(56,16,42,0.52),rgba(28,10,16,0.82))]',
                  isPinned ? 'ring-2' : 'border-border/75'
                )}
                style={{
                  borderColor: isPinned ? tier.accentHex : undefined,
                  boxShadow: isPinned
                    ? `0 14px 36px -14px rgba(${tier.glowRgb}, 0.48)`
                    : undefined,
                }}
              >
                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-50'
                  style={{ backgroundColor: tier.accentHex }}
                />

                <div>
                  <div className='flex items-center justify-between gap-1.5'>
                    <span
                      className='inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold'
                      style={{
                        borderColor: `${tier.accentHex}66`,
                        backgroundColor: `rgba(${tier.glowRgb}, 0.16)`,
                        color: tier.accentHex,
                      }}
                    >
                      {tier.sealText} · {tier.rarityTag}
                    </span>
                    <div className='flex items-center gap-1'>
                      {pityRuleBadge && (
                        <span className='rounded-full border border-[#ffe27a]/45 bg-[#b81d18]/80 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#fff3c2]'>
                          {pityRuleBadge}
                        </span>
                      )}
                      <span className='text-muted-foreground font-mono text-[11px] tabular-nums'>
                        {tier.probability}%
                      </span>
                    </div>
                  </div>

                  <div className='mt-3 flex items-center gap-3'>
                    <ArcanaCrestIcon
                      tierId={tier.id}
                      accentHex={tier.accentHex}
                      secondaryHex={tier.secondaryHex}
                      className='size-12 shrink-0 transition-transform duration-300 group-hover:scale-110'
                    />
                    <div>
                      <div
                        className='font-editorial text-2xl font-bold tracking-tight tabular-nums'
                        style={{ color: tier.accentHex }}
                      >
                        +¥{tier.amountLabel}
                      </div>
                      <div className='font-editorial text-foreground text-sm font-semibold'>
                        {tier.cardName}
                      </div>
                    </div>
                  </div>

                  <p className='text-muted-foreground mt-2.5 line-clamp-2 text-xs leading-relaxed'>
                    {tier.verse}
                  </p>
                </div>

                <div className='border-border/50 text-muted-foreground group-hover:text-foreground mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] font-medium transition-colors'>
                  <span className='inline-flex items-center gap-1'>
                    <Play className='size-3' aria-hidden='true' />
                    单抽演练此签
                  </span>
                  <Sparkles
                    className='size-3 opacity-60 transition-opacity group-hover:opacity-100'
                    style={{ color: tier.accentHex }}
                    aria-hidden='true'
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Live Preview Session History */}
      {props.history.length > 0 && (
        <div className='border-border/65 bg-card/70 rounded-2xl border p-4 backdrop-blur-xs sm:p-5'>
          <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2 text-xs font-semibold'>
              <History className='text-primary size-3.5' aria-hidden='true' />
              <span>本次新春祈福记录（累计抽取 {totalPulls} 签）</span>
            </div>
            <span className='text-warning font-mono text-xs font-semibold tabular-nums'>
              累计获赠红包 +¥{totalWon.toFixed(2)}
            </span>
          </div>

          <div className='flex flex-wrap gap-2'>
            {props.history.map((item) => (
              <div
                key={item.uid}
                className='border-border/75 bg-background/75 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs'
              >
                <span className='bg-primary/15 text-primary rounded-full px-2 py-0.5 font-mono text-[10px] font-bold'>
                  {getDrawCountLabel(item.drawCount)}
                </span>
                <span
                  className='font-editorial font-semibold'
                  style={{ color: item.topTier.accentHex }}
                >
                  最高 {item.topTier.cardName}
                </span>
                {item.pityHits.includes('major') && (
                  <span className='rounded-full bg-[#b81d18] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#fff3c2]'>
                    30抽大保底
                  </span>
                )}
                {!item.pityHits.includes('major') &&
                  item.pityHits.includes('minor') && (
                    <span className='border-warning/40 bg-warning/15 text-warning rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-bold'>
                      10抽小保底
                    </span>
                  )}
                <span className='text-warning font-mono font-bold tabular-nums'>
                  +¥{item.totalAmount.toFixed(2)}
                </span>
                <span className='text-muted-foreground/70 font-mono text-[10px]'>
                  {item.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
