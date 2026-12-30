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
import { RotateCcw, Sparkles } from 'lucide-react'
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
    'Warm palace-lantern light spills across the carved jade paperweight beside a cup of osmanthus tea. He does not look up right away; his gaze lingers on the red plum petal resting on your cloak as distant midnight fireworks bloom beyond the eaves.'
  )
  const dialogueLine = t(
    '"Three New Years without a letter, and you cross half the city through lantern crowds just to return an old bookmark?"'
  )
  const closingAction = t(
    'He slips a gilded red envelope between the open pages, steps half a pace closer, and warms your fingers around the porcelain cup: "The tea is still hot. Stay until the first bell of spring — tonight, this desk keeps your seat."'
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
        'zmeowo-sensitive bg-card border-warning/35 relative w-full max-w-xl overflow-hidden border p-5 shadow-[0_28px_72px_-24px_rgba(0,0,0,0.68)] sm:p-6',
        props.className
      )}
    >
      {/* Top red-and-gold brocade hairline */}
      <div
        aria-hidden='true'
        className='spring-ornament spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85'
      />

      {/* Inner Xuan-paper scroll hairline frame */}
      <div
        aria-hidden='true'
        className='border-warning/20 pointer-events-none absolute inset-1.5 border'
      />
      {/* Oriental gilded fretwork corner brackets */}
      <span
        aria-hidden='true'
        className='border-warning pointer-events-none absolute -top-px -left-px size-3 border-t-2 border-l-2'
      />
      <span
        aria-hidden='true'
        className='border-warning pointer-events-none absolute -top-px -right-px size-3 border-t-2 border-r-2'
      />
      <span
        aria-hidden='true'
        className='border-primary pointer-events-none absolute -bottom-px -left-px size-3 border-b-2 border-l-2'
      />
      <span
        aria-hidden='true'
        className='border-primary pointer-events-none absolute -right-px -bottom-px size-3 border-r-2 border-b-2'
      />

      {/* Manuscript Top Header with Cinnabar Seal Stamp */}
      <div className='border-border/80 relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs'>
        <div className='flex flex-wrap items-center gap-2'>
          <span
            aria-hidden='true'
            className='spring-ornament inline-flex items-center justify-center rounded-xs border border-[#ffd875]/60 bg-[#b81d18] px-1.5 py-0.5 font-serif text-[10px] leading-none font-bold tracking-widest text-[#fff3cc]'
          >
            贺岁
          </span>
          <span className='font-editorial text-foreground text-sm font-semibold'>
            {t('Lantern Eve Pact · Act III')}
          </span>
          <span className='text-muted-foreground font-mono'>
            claude-sonnet-4-5
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <span className='border-warning/45 bg-warning/14 text-warning border px-2 py-0.5 text-[11px] font-medium'>
            {t('New Year Eve Scene')}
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
              className='bg-warning terminal-demo-blink ml-1 inline-block h-3.5 w-1.5 align-text-bottom'
            />
          )}
        </blockquote>

        {(visibleClosing || !isStreaming) && (
          <p className='text-muted-foreground text-[13.5px]'>
            {visibleClosing}
            {isStreaming && charCount > dialogueLine.length && (
              <span
                aria-hidden='true'
                className='bg-warning terminal-demo-blink ml-1 inline-block h-3.5 w-1.5 align-text-bottom'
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
        className='border-warning/35 bg-muted/45 hover:bg-primary/10 relative z-10 mt-4 w-full border border-dashed px-3.5 py-2.5 text-left text-xs transition-colors'
      >
        <div className='flex items-center justify-between gap-2'>
          <span className='text-warning inline-flex items-center gap-1.5 font-medium'>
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
              '"The ink on that red envelope dried days ago... acting surprised on New Year\'s Eve while your name was already written in gold brush strokes on the cover."'
            )}
          </p>
        )}
      </button>

      {/* Live Gateway Telemetry Receipt */}
      <div className='border-border/80 text-muted-foreground relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[11px] tabular-nums'>
        <span>
          TTFT <strong className='text-foreground font-semibold'>0.76s</strong>{' '}
          · <strong className='text-warning font-semibold'>69.2 tok/s</strong>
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
