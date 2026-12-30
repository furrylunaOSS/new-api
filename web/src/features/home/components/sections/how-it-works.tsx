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
import { BarChart3, Flower2, Settings, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

export function HowItWorks() {
  const { t } = useTranslation()

  const steps = [
    {
      num: 'Ⅰ',
      title: t('Create API Key'),
      desc: t(
        'Generate an independent key and choose an official or daily value route group'
      ),
      icon: <Settings className='size-6' strokeWidth={1.5} />,
    },
    {
      num: 'Ⅱ',
      title: t('Connect Your Client'),
      desc: t(
        'Paste the endpoint into SillyTavern, RisuAI, Cherry Studio, or open the built-in Playground'
      ),
      icon: <Zap className='size-6' strokeWidth={1.5} />,
    },
    {
      num: 'Ⅲ',
      title: t('Stream with Cache Savings'),
      desc: t(
        'Enjoy steady streaming prose while inspecting transparent prompt-cache savings per turn'
      ),
      icon: <BarChart3 className='size-6' strokeWidth={1.5} />,
    },
  ]

  return (
    <section className='border-border/50 relative z-10 border-t px-6 py-24 md:py-32'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-16 text-center md:mb-20'>
          <p className='text-warning mb-3 inline-flex items-center justify-center gap-1.5 font-mono text-xs font-medium tracking-[0.16em] uppercase'>
            <Flower2
              className='spring-ornament text-primary size-3.5'
              aria-hidden='true'
            />
            <span>{t('How It Works')}</span>
            <Flower2
              className='spring-ornament text-primary size-3.5'
              aria-hidden='true'
            />
          </p>
          <h2 className='font-editorial text-2xl font-semibold tracking-tight md:text-3xl'>
            {t('Three steps to get started')}
          </h2>
        </AnimateInView>

        <div className='grid gap-8 md:grid-cols-3 md:gap-12'>
          {steps.map((step, i) => (
            <AnimateInView
              key={step.num}
              delay={i * 150}
              animation='fade-up'
              className='relative flex flex-col items-center text-center'
            >
              <div className='relative mb-6'>
                <div className='text-primary border-primary/25 bg-card flex size-16 items-center justify-center rounded-2xl border shadow-xs transition-colors'>
                  {step.icon}
                </div>
                <div className='bg-primary text-primary-foreground font-editorial absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full text-xs font-semibold'>
                  {step.num}
                </div>
              </div>
              <h3 className='font-editorial mb-2 text-base font-semibold'>
                {step.title}
              </h3>
              <p className='text-muted-foreground max-w-[260px] text-sm leading-relaxed'>
                {step.desc}
              </p>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}
