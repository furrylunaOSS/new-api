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
import { History, Sparkles } from 'lucide-react'

import dayjs from '@/lib/dayjs'
import { cn } from '@/lib/utils'

import { mapQuotaToLuckyTier, type ServerLotteryRecentDraw } from '../api'
import { LUCKY_TIERS } from '../constants'
import { ArcanaCrestIcon } from './arcana-crest-icon'

export interface ArcanaTierCompendiumProps {
  recentDraws: readonly ServerLotteryRecentDraw[]
  quotaPerUnit?: number
}

export function ArcanaTierCompendium(props: ArcanaTierCompendiumProps) {
  const totalRecentAmount = props.recentDraws.reduce((sum, item) => {
    const tier = mapQuotaToLuckyTier(item.quota_awarded, props.quotaPerUnit)
    return sum + tier.amount
  }, 0)

  return (
    <div className='mt-10 space-y-8'>
      {/* 8-Tier Symmetrical 2x4 Spring Festival Fortune Gallery (Read-Only Prize Pool) */}
      <div>
        <div className='mb-4 flex flex-wrap items-end justify-between gap-2'>
          <div>
            <p className='text-primary font-mono text-[11px] font-medium tracking-[0.18em] uppercase'>
              SPRING FORTUNE POOL // 8 TIERS & DUAL PITY
            </p>
            <h2 className='font-editorial text-lg font-semibold tracking-tight sm:text-xl'>
              新春八档祥瑞奖池与双保底概率公示
            </h2>
          </div>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='border-border/75 bg-card/80 text-muted-foreground rounded-full border px-3 py-1 font-mono text-[11px]'>
              基础档（¥0.01 + ¥0.02）
              <strong className='text-foreground'>75%</strong>
            </span>
            <span className='border-warning/35 bg-warning/10 text-warning rounded-full border px-3 py-1 font-mono text-[11px]'>
              累计 10 抽必出 <strong>¥3.0</strong> · 累计 30 抽必出{' '}
              <strong>¥5.0</strong>
            </span>
          </div>
        </div>

        <div
          role='list'
          className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'
        >
          {LUCKY_TIERS.map((tier) => {
            let pityRuleBadge = ''
            if (tier.id === '5') {
              pityRuleBadge = '30抽大保底'
            } else if (tier.id === '3') {
              pityRuleBadge = '10抽小保底'
            }

            return (
              <div
                key={tier.id}
                role='listitem'
                className={cn(
                  'bg-card/85 border-border/75 group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300',
                  tier.isSupreme &&
                    'border-[#ffe46b]/55 bg-[linear-gradient(155deg,rgba(56,16,42,0.52),rgba(28,10,16,0.82))]'
                )}
              >
                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-25 blur-2xl'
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
                      className='size-12 shrink-0'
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

                <div className='border-border/50 text-muted-foreground mt-3 flex items-center justify-between border-t pt-2.5 text-[11px]'>
                  <span>抽中实时入账账户余额</span>
                  <Sparkles
                    className='size-3 opacity-75'
                    style={{ color: tier.accentHex }}
                    aria-hidden='true'
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Real Server Account Draw Records */}
      <div className='border-border/65 bg-card/70 rounded-2xl border p-4 backdrop-blur-xs sm:p-5'>
        <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-2 text-xs font-semibold'>
            <History className='text-primary size-3.5' aria-hidden='true' />
            <span>
              最近中奖入账记录（近 {props.recentDraws.length} 次祈愿）
            </span>
          </div>
          {props.recentDraws.length > 0 && (
            <span className='text-warning font-mono text-xs font-semibold tabular-nums'>
              近期累计入账 +¥{totalRecentAmount.toFixed(2)}
            </span>
          )}
        </div>

        {props.recentDraws.length === 0 ? (
          <p className='text-muted-foreground py-3 text-xs'>
            暂无祈愿抽卡记录，完成消费、充值或每日调用任务获取祈愿券后即可抽取余额奖励。
          </p>
        ) : (
          <div className='flex flex-wrap gap-2'>
            {props.recentDraws.map((record) => {
              const tier = mapQuotaToLuckyTier(
                record.quota_awarded,
                props.quotaPerUnit
              )
              return (
                <div
                  key={record.id}
                  className='border-border/75 bg-background/75 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs'
                >
                  <span
                    className='font-editorial font-semibold'
                    style={{ color: tier.accentHex }}
                  >
                    {tier.cardName}
                  </span>
                  <span className='text-warning font-mono font-bold tabular-nums'>
                    +¥{tier.amountLabel}
                  </span>
                  <span className='text-muted-foreground/70 font-mono text-[10px]'>
                    {dayjs.unix(record.created_at).format('MM-DD HH:mm:ss')}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
