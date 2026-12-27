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
import { CherryStudio } from '@lobehub/icons'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  Crown,
  Feather,
  Flame,
  Flower2,
  Sparkles,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'

import { HeroAstrolabeCanvas } from '../hero-astrolabe-canvas'
import { HeroManuscriptDemo } from '../hero-manuscript-demo'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const docsUrl = (status?.docs_link as string | undefined) || ''

  const renderDocsButton = () => {
    if (!docsUrl) {
      return (
        <Button
          variant='outline'
          className='border-border/70 hover:border-primary/45 hover:bg-primary/8 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
          render={<Link to='/rankings' />}
        >
          <Sparkles className='text-primary size-4' aria-hidden='true' />
          <span>{t('Rankings')}</span>
        </Button>
      )
    }

    const isExternal = docsUrl.startsWith('http')
    if (isExternal) {
      return (
        <Button
          variant='outline'
          className='group border-border/70 hover:border-primary/45 hover:bg-primary/8 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
          render={
            <a href={docsUrl} target='_blank' rel='noopener noreferrer' />
          }
        >
          <BookOpen className='text-muted-foreground group-hover:text-foreground size-4 transition-colors duration-200' />
          <span>{t('Docs')}</span>
        </Button>
      )
    }
    return (
      <Button
        variant='outline'
        className='group border-border/70 hover:border-primary/45 hover:bg-primary/8 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
        render={<Link to={docsUrl} />}
      >
        <BookOpen className='text-muted-foreground group-hover:text-foreground size-4 transition-colors duration-200' />
        <span>{t('Docs')}</span>
      </Button>
    )
  }

  return (
    <section className='zmeowo-aurora-backdrop relative z-10 overflow-hidden px-6 pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-36 lg:pb-28'>
      <HeroAstrolabeCanvas />
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden='true'
        className='zmeowo-dot-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_35%,black_25%,transparent_100%)] opacity-70'
      />

      <div className='mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10'>
        {/* Left Column: Editorial Manifesto & Client Ecosystem */}
        <div className='flex flex-col items-start text-left lg:col-span-6'>
          <div
            className='landing-animate-fade-up border-warning/40 bg-primary/12 text-warning mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-wider uppercase opacity-0'
            style={{ animationDelay: '0ms' }}
          >
            <Flower2
              className='spring-ornament text-primary size-3.5 shrink-0'
              aria-hidden='true'
            />
            <span className='relative flex size-1.5'>
              <span className='bg-warning absolute inline-flex h-full w-full animate-ping rounded-full opacity-75' />
              <span className='bg-warning relative inline-flex size-1.5 rounded-full' />
            </span>
            <span>
              {t('Crimson Spring Edition · Interactive Fiction & Multi-Model Gateway')}
            </span>
          </div>

          <h1
            className='font-editorial landing-animate-fade-up text-[clamp(2.15rem,4.3vw,3.35rem)] leading-[1.22] font-semibold tracking-tight'
            style={{ animationDelay: '60ms' }}
          >
            {t('Steady, Low-Latency, Expressive —')}
            <br />
            <span className='from-primary via-warning to-chart-4 bg-linear-to-r bg-clip-text text-transparent'>
              {t('Keep Every Scene Unbroken and In Character.')}
            </span>
          </h1>

          <p
            className='landing-animate-fade-up text-muted-foreground mt-5 max-w-xl text-base leading-[1.85] opacity-0 md:text-[15px]'
            style={{ animationDelay: '120ms' }}
          >
            {t(
              'High-availability multi-model gateway tailored for SillyTavern, long-form interactive fiction, and creative writing. Native Claude & Gemini prompt-cache passthrough, daily-reset monthly plans, and zero-retention streaming privacy.'
            )}
          </p>

          <div
            className='landing-animate-fade-up mt-8 flex flex-wrap items-center gap-3 opacity-0'
            style={{ animationDelay: '180ms' }}
          >
            {props.isAuthenticated ? (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/dashboard' />}
                >
                  {t('Go to Dashboard')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/70 hover:border-primary/45 hover:bg-primary/8 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/playground' />}
                >
                  <Feather className='mr-1.5 size-4' aria-hidden='true' />
                  {t('Online Playground')}
                </Button>
                <Button
                  variant='outline'
                  className='border-warning/45 bg-primary/10 text-warning hover:bg-primary/18 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/lucky-draw' />}
                >
                  <Flame className='text-primary mr-1.5 size-4' aria-hidden='true' />
                  <span>{t('Spring Lucky Draw')}</span>
                </Button>
                <Button
                  variant='outline'
                  className='border-primary/40 bg-card/70 hover:border-warning/50 hover:bg-primary/10 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/leaderboard' />}
                >
                  <Crown className='text-warning mr-1.5 size-4' aria-hidden='true' />
                  <span>{t('Call Leaderboard')}</span>
                </Button>
                {renderDocsButton()}
              </>
            ) : (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/sign-up' />}
                >
                  {t('Get Started')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/70 hover:border-primary/45 hover:bg-primary/8 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/pricing' />}
                >
                  {t('View Pricing')}
                </Button>
                <Button
                  variant='outline'
                  className='border-warning/45 bg-primary/10 text-warning hover:bg-primary/18 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/lucky-draw' />}
                >
                  <Flame className='text-primary mr-1.5 size-4' aria-hidden='true' />
                  <span>{t('Spring Lucky Draw')}</span>
                </Button>
                <Button
                  variant='outline'
                  className='border-primary/40 bg-card/70 hover:border-warning/50 hover:bg-primary/10 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/leaderboard' />}
                >
                  <Crown className='text-warning mr-1.5 size-4' aria-hidden='true' />
                  <span>{t('Call Leaderboard')}</span>
                </Button>
                {renderDocsButton()}
              </>
            )}
          </div>

          {/* Compatible RP & Writing Clients */}
          <div
            className='landing-animate-fade-up border-border/60 mt-10 w-full max-w-xl border-t pt-6 opacity-0'
            style={{ animationDelay: '240ms' }}
          >
            <div className='mb-3.5 flex flex-col gap-1'>
              <span className='text-muted-foreground font-mono text-[11px] font-medium tracking-[0.14em] uppercase'>
                {t('Compatible Clients & Protocols')}
              </span>
              <p className='text-muted-foreground/80 text-xs leading-relaxed'>
                {t(
                  'Drop-in OpenAI, Anthropic, and Gemini endpoints for roleplay frontends and desktop writing tools.'
                )}
              </p>
            </div>
            <div className='flex flex-wrap items-center gap-2.5'>
              <span className='border-primary/30 bg-primary/8 text-foreground inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium'>
                <span
                  aria-hidden='true'
                  className='bg-primary size-1.5 rounded-full'
                />
                <span>SillyTavern</span>
              </span>
              <span className='border-border/70 bg-card/70 text-foreground/90 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium'>
                <span
                  aria-hidden='true'
                  className='bg-chart-2 size-1.5 rounded-full'
                />
                <span>RisuAI</span>
              </span>
              <a
                href='https://cherry-ai.com'
                target='_blank'
                rel='noopener noreferrer'
                className='border-border/70 bg-card/70 text-foreground/90 hover:border-primary/45 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors'
              >
                <CherryStudio.Color size={16} className='shrink-0' />
                <span>Cherry Studio</span>
              </a>
              <span className='border-border/70 bg-card/70 text-muted-foreground inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium'>
                <span>Kelivo / OpenAI SDK</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Live-Streaming Literary Manuscript Window */}
        <div
          className='landing-animate-fade-up flex w-full justify-center opacity-0 lg:col-span-6'
          style={{ animationDelay: '280ms' }}
        >
          <HeroManuscriptDemo className='mt-4 lg:mt-0' />
        </div>
      </div>
    </section>
  )
}
