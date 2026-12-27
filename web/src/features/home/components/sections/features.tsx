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
  Zap,
  Shield,
  Globe,
  Code,
  Gauge,
  DollarSign,
  Users,
  HeartHandshake,
  Flower2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

interface FeaturesProps {
  className?: string
}

export function Features(_props: FeaturesProps) {
  const { t } = useTranslation()

  const features = [
    {
      id: 'cache',
      num: '01',
      title: t('Native Prompt Cache Passthrough'),
      desc: t(
        'Transparently forwards Anthropic and Gemini context caching discounts so long worldbooks and character settings cost up to 80% less across multi-turn sessions.'
      ),
      span: 'md:col-span-2',
      icon: <Zap className='text-primary size-4' />,
      visual: (
        <div className='mt-5 grid grid-cols-3 gap-2.5'>
          {[
            'Claude Sonnet 4.5',
            'Gemini 2.5 Pro',
            'DeepSeek V3',
            'Grok 3',
            'Claude Opus 4',
            'Qwen Max',
          ].map((name) => (
            <div
              key={name}
              className='border-border/60 bg-card/70 text-foreground/85 hover:border-primary/40 hover:bg-primary/8 flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs transition-colors duration-300'
            >
              {name}
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'privacy',
      num: '02',
      title: t('Zero-Retention Privacy'),
      desc: t(
        'Pure streaming relay architecture: token counts are billed accurately while character cards and story content are never stored on disk.'
      ),
      span: 'md:col-span-1',
      icon: <Shield className='text-success size-4' />,
      visual: (
        <div className='mt-5 flex items-center justify-center'>
          <div className='relative'>
            <div className='border-success/25 bg-success/8 flex size-16 items-center justify-center rounded-2xl border'>
              <Shield className='text-success size-7' strokeWidth={1.5} />
            </div>
            <div className='bg-success text-success-foreground absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full'>
              <svg
                className='size-2.5'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
                strokeWidth={3}
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  d='m4.5 12.75 6 6 9-13.5'
                />
              </svg>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'groups',
      num: '03',
      title: t('Flexible Route Groups'),
      desc: t(
        'Switch freely between official high-stability channels and high-value daily groups with per-key quota limits.'
      ),
      span: 'md:col-span-1',
      icon: <Globe className='text-chart-2 size-4' />,
      visual: (
        <div className='mt-5 space-y-2.5'>
          {[
            t('Official High-Stability 1.0x'),
            t('Daily Value Group 0.45x'),
            t('Per-Key Quota Guard'),
          ].map((step, i) => (
            <div key={step} className='flex items-center gap-2'>
              <div
                className={
                  i === 0
                    ? 'border-primary/40 bg-primary/15 text-primary flex size-6 items-center justify-center rounded-full border font-mono text-[10px] font-bold'
                    : 'border-border/60 bg-muted text-muted-foreground flex size-6 items-center justify-center rounded-full border font-mono text-[10px] font-bold'
                }
              >
                {i + 1}
              </div>
              <div className='bg-border/50 h-px flex-1' />
              <span className='text-muted-foreground text-xs'>{step}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'clients',
      num: '04',
      title: t('Universal Client Compatibility'),
      desc: t(
        'Standard OpenAI, Anthropic, and Gemini endpoints work out of the box with SillyTavern, RisuAI, Cherry Studio, and the built-in Playground.'
      ),
      span: 'md:col-span-2',
      icon: <Code className='text-primary size-4' />,
      visual: (
        <div className='mt-5 flex flex-wrap items-center gap-3'>
          <div className='flex -space-x-2'>
            {['ST', 'Risu', 'API', 'Web'].map((n) => (
              <div
                key={n}
                className='border-background bg-muted text-foreground/85 flex size-8 items-center justify-center rounded-full border-2 font-mono text-[9px] font-semibold'
              >
                {n}
              </div>
            ))}
          </div>
          <div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <Code className='text-primary size-3.5' />
            {t('Multi-protocol Compatible')}
          </div>
        </div>
      ),
    },
  ]

  const additionalFeatures = [
    {
      icon: <Gauge className='size-5' strokeWidth={1.5} />,
      title: t('High Performance'),
      desc: t('Support for high concurrency with automatic load balancing'),
    },
    {
      icon: <DollarSign className='size-5' strokeWidth={1.5} />,
      title: t('Transparent Billing'),
      desc: t('Pay-as-you-go or daily-reset monthly plans with cache receipts'),
    },
    {
      icon: <Users className='size-5' strokeWidth={1.5} />,
      title: t('Multi-Device Keys'),
      desc: t('Separate keys and budget caps across desktop and mobile clients'),
    },
    {
      icon: <HeartHandshake className='size-5' strokeWidth={1.5} />,
      title: t('Built-In Playground'),
      desc: t('Test model prose and latency instantly right inside the browser'),
    },
  ]

  return (
    <section className='relative z-10 px-6 py-24 md:py-32'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-16 max-w-xl'>
          <p className='text-warning mb-3 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.16em] uppercase'>
            <Flower2
              className='spring-ornament text-primary size-3.5'
              aria-hidden='true'
            />
            <span>{t('Core Capabilities')}</span>
          </p>
          <h2 className='font-editorial text-2xl leading-snug font-semibold tracking-tight md:text-3xl'>
            {t('Crafted for immersive dialogue,')}
            <br />
            {t('engineered for long-context stability')}
          </h2>
        </AnimateInView>

        {/* Bento grid */}
        <div className='border-border/60 bg-border/60 grid gap-px overflow-hidden rounded-xl border md:grid-cols-3'>
          {features.map((f, i) => (
            <AnimateInView
              key={f.id}
              delay={i * 100}
              animation='scale-in'
              className={`bg-card/85 group hover:bg-card p-7 transition-colors duration-300 md:p-8 ${f.span}`}
            >
              <div className='mb-3 flex items-center gap-3'>
                <span className='border-primary/30 bg-primary/10 text-primary flex size-7 items-center justify-center rounded-md border font-mono text-[10px] font-semibold tabular-nums'>
                  {f.num}
                </span>
                <h3 className='font-editorial text-base font-semibold'>
                  {f.title}
                </h3>
              </div>
              <p className='text-muted-foreground text-sm leading-relaxed'>
                {f.desc}
              </p>
              {f.visual}
            </AnimateInView>
          ))}
        </div>

        {/* Additional features row */}
        <div className='mt-14 grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-12'>
          {additionalFeatures.map((f, i) => (
            <AnimateInView
              key={f.title}
              delay={i * 100}
              animation='fade-up'
              className='flex flex-col items-center text-center'
            >
              <div className='text-primary border-primary/25 bg-primary/8 mb-3 flex size-12 items-center justify-center rounded-xl border transition-colors'>
                {f.icon}
              </div>
              <h3 className='font-editorial mb-1.5 text-sm font-semibold'>
                {f.title}
              </h3>
              <p className='text-muted-foreground max-w-[210px] text-xs leading-relaxed'>
                {f.desc}
              </p>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}
