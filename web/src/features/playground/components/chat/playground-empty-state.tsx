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
import {
  BookOpenIcon,
  FeatherIcon,
  Flower2Icon,
  LayersIcon,
  SparklesIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

type PlaygroundEmptyStateProps = {
  onSelectPrompt: (prompt: string) => void
}

const starterPrompts = [
  {
    icon: FeatherIcon,
    text: "Write a restrained New Year's Eve reunion dialogue beneath palace lanterns between two estranged partners, focusing on micro-expressions and unspoken subtext.",
  },
  {
    icon: BookOpenIcon,
    text: 'Continue an interactive fiction chapter in third-person literary prose, keeping dialogue sharp and pacing deliberate.',
  },
  {
    icon: LayersIcon,
    text: 'Draft a structured character sheet and worldbook entry with personality anchors, speech habits, and opening hooks.',
  },
  {
    icon: SparklesIcon,
    text: 'Compare two distinct prose tones for the same dramatic turning point: understated tension vs. direct confrontation.',
  },
]

export function PlaygroundEmptyState(props: PlaygroundEmptyStateProps) {
  const { t } = useTranslation()

  return (
    <div className='flex min-h-[min(520px,calc(100svh-18rem))] items-center justify-center px-1 py-8 md:py-12'>
      <div className='grid w-full max-w-2xl gap-5 text-center'>
        <div className='border-warning/35 bg-primary/10 text-warning relative mx-auto flex size-11 items-center justify-center rounded-xl border'>
          <FeatherIcon className='size-5' aria-hidden='true' />
          <Flower2Icon
            className='spring-ornament text-primary absolute -top-1.5 -right-1.5 size-3.5'
            aria-hidden='true'
          />
        </div>

        <div className='grid gap-2'>
          <span className='text-warning inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] uppercase'>
            <Flower2Icon
              className='spring-ornament text-primary size-3'
              aria-hidden='true'
            />
            <span>ZMEOWO // CRIMSON SPRING STAGE</span>
          </span>
          <h2 className='font-editorial text-xl font-semibold tracking-tight text-balance md:text-2xl'>
            {t('Start a playground chat')}
          </h2>
          <p className='text-muted-foreground mx-auto max-w-lg text-sm leading-6 text-balance'>
            {t(
              'Test a model with a starter prompt, or write your own request below.'
            )}
          </p>
        </div>

        <div className='grid gap-2.5 sm:grid-cols-2'>
          {starterPrompts.map((item) => {
            const Icon = item.icon
            const prompt = t(item.text)

            return (
              <Button
                className='border-border/70 bg-card/75 hover:border-primary/45 hover:bg-primary/8 h-auto min-h-12 justify-start gap-2.5 px-3.5 py-3 text-left text-xs leading-relaxed whitespace-normal'
                key={item.text}
                onClick={() => props.onSelectPrompt(prompt)}
                variant='outline'
              >
                <Icon className='text-primary mt-0.5 size-4 shrink-0' />
                <span className='line-clamp-2'>{prompt}</span>
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
