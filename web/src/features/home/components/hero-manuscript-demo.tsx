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
import { RotateCcw, Snowflake, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface HeroManuscriptDemoProps {
  className?: string
}

export function HeroManuscriptDemo(props: HeroManuscriptDemoProps) {
  const { t } = useTranslation()
  const [charCount, setCharCount] = useState(0)
  const [runId, setRunId] = useState(0)
  const [subtextOpen, setSubtextOpen] = useState(false)

  const stageSetup = t(
    'Hearthfire glints across the silver cufflink beside a mug of spiced cider. He does not reach for it right away; his gaze lingers on the melting snowflakes along your collar as his knuckles tap once against the cedarwood desk.'
  )
  const dialogueLine = t(
    '"Three winters without a word, and you knock on my door on Christmas Eve just to settle a storage fee?"'
  )
  const closingAction = t(
    'He tucks a sprig of holly between the open pages, steps half a pace closer, and presses a warm wool scarf into your palm: "You cannot afford the interest. Warm your hands by the fire first — until the snowstorm clears, the lock stays mine."'
  )

  const totalChars = dialogueLine.length + closingAction.length

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reducedMotion) {
      setCharCount(totalChars)
      return
    }

    setCharCount(0)
    const timer = window.setInterval(() => {
      setCharCount((prev) => {
        if (prev + 2 >= totalChars) {
          window.clearInterval(timer)
          return totalChars
        }
        return prev + 2
      })
    }, 28)

    return () => window.clearInterval(timer)
  }, [runId, totalChars])

  const handleReplay = useCallback(() => {
    setRunId((prev) => prev + 1)
  }, [])

  const visibleDialogue = dialogueLine.slice(
    0,
    Math.min(charCount, dialogueLine.length)
  )
  const visibleClosing =
    charCount > dialogueLine.length
      ? closingAction.slice(0, charCount - dialogueLine.length)
      : ''
  const isStreaming = charCount < totalChars

  return (
    <div
      className={cn(
        'zmeowo-sensitive bg-card border-primary/35 relative w-full max-w-xl overflow-hidden border p-5 shadow-[0_28px_72px_-24px_rgba(0,0,0,0.65)] sm:p-6',
        props.className
      )}
    >
      {/* Yuletide diagonal holly-and-crimson ribbon accent */}
      <div
        aria-hidden='true'
        className='christmas-ornament christmas-candy-ribbon pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85'
      />

      {/* Inner bookplate hairline frame */}
      <div
        aria-hidden='true'
        className='border-border/70 pointer-events-none absolute inset-1.5 border'
      />
      {/* Corner registration ticks */}
      <span
        aria-hidden='true'
        className='border-primary pointer-events-none absolute -top-px -left-px size-2.5 border-t-2 border-l-2'
      />
      <span
        aria-hidden='true'
        className='border-primary pointer-events-none absolute -top-px -right-px size-2.5 border-t-2 border-r-2'
      />
      <span
        aria-hidden='true'
        className='border-chart-2 pointer-events-none absolute -bottom-px -left-px size-2.5 border-b-2 border-l-2'
      />
      <span
        aria-hidden='true'
        className='border-chart-2 pointer-events-none absolute -right-px -bottom-px size-2.5 border-r-2 border-b-2'
      />

      {/* Manuscript Top Header */}
      <div className='border-border/80 relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs'>
        <div className='flex flex-wrap items-center gap-2'>
          <Snowflake
            aria-hidden='true'
            className='christmas-ornament text-primary size-3.5 shrink-0'
          />
          <span className='font-editorial text-foreground text-sm font-semibold'>
            {t('Snowy Eve Hearth · Act III')}
          </span>
          <span className='text-muted-foreground font-mono'>
            claude-sonnet-4-5
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <span className='border-chart-2/40 bg-chart-2/12 text-chart-2 border px-2 py-0.5 text-[11px] font-medium'>
            {t('Yuletide Scene')}
          </span>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleReplay}
            className='text-primary hover:text-primary h-6 gap-1 px-1.5 font-mono text-[11px]'
          >
            <RotateCcw className='size-3' aria-hidden='true' />
            <span>{t('Replay stream')}</span>
          </Button>
        </div>
      </div>

      {/* Literary Prose Stream */}
      <div className='font-editorial relative z-10 min-h-[176px] space-y-3 text-[14.5px] leading-[1.92]'>
        <p className='text-muted-foreground text-[13.5px]'>{stageSetup}</p>

        <blockquote className='border-primary text-foreground border-l-2 pl-3.5'>
          {visibleDialogue}
          {isStreaming && charCount <= dialogueLine.length && (
            <span
              aria-hidden='true'
              className='bg-primary terminal-demo-blink ml-1 inline-block h-3.5 w-1.5 align-text-bottom'
            />
          )}
        </blockquote>

        {(visibleClosing || !isStreaming) && (
          <p className='text-muted-foreground text-[13.5px]'>
            {visibleClosing}
            {isStreaming && charCount > dialogueLine.length && (
              <span
                aria-hidden='true'
                className='bg-primary terminal-demo-blink ml-1 inline-block h-3.5 w-1.5 align-text-bottom'
              />
            )}
          </p>
        )}
      </div>

      {/* Expandable Subtext Annotation */}
      <button
        type='button'
        aria-expanded={subtextOpen}
        onClick={() => setSubtextOpen((prev) => !prev)}
        className='border-primary/35 bg-muted/45 hover:bg-primary/10 relative z-10 mt-4 w-full border border-dashed px-3.5 py-2.5 text-left text-xs transition-colors'
      >
        <div className='flex items-center justify-between gap-2'>
          <span className='text-primary inline-flex items-center gap-1.5 font-medium'>
            <Sparkles className='size-3.5' aria-hidden='true' />
            <span>{t('Subtext note · Click to reveal inner monologue')}</span>
          </span>
          <span className='text-muted-foreground font-mono text-[11px]'>
            SUBTEXT
          </span>
        </div>
        {subtextOpen && (
          <p className='font-editorial text-foreground mt-2 text-[13px] leading-relaxed'>
            {t(
              '"His fingers are still warm from the hearth... talking about settling accounts on Christmas Eve while his thumb never stopped tracing the engraved winter date inside that cufflink."'
            )}
          </p>
        )}
      </button>

      {/* Live Gateway Telemetry Receipt */}
      <div className='border-border/80 text-muted-foreground relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[11px] tabular-nums'>
        <span>
          TTFT <strong className='text-foreground font-semibold'>0.76s</strong>{' '}
          · <strong className='text-primary font-semibold'>69.2 tok/s</strong>
        </span>
        <span className='text-success font-medium'>
          CACHE HIT 84% (-$0.041)
        </span>
        <span>
          {t('Billed')}{' '}
          <strong className='text-foreground font-semibold'>$0.008</strong>
        </span>
      </div>
    </div>
  )
}
