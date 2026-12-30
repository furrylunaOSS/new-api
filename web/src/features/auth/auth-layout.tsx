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
import { Link } from '@tanstack/react-router'
import { Flower2, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { DiscreetModeToggle } from '@/components/discreet-mode-toggle'
import { SpringLanternGarland } from '@/components/spring-lantern-garland'
import { SpringPetalsToggle } from '@/components/spring-petals-toggle'
import { ThemeSwitch } from '@/components/theme-switch'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout(props: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()
  const discreetEnabled = useDiscreetModeStore((state) => state.enabled)
  const displayTitle = discreetEnabled ? 'ZMEOWO' : systemName

  return (
    <div className='bg-background relative grid min-h-svh max-w-none lg:grid-cols-[1.06fr_minmax(460px,0.94fr)]'>
      {/* Left Editorial Salon Panel (Desktop) */}
      <aside className='zmeowo-aurora-backdrop border-border/60 bg-card/45 relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:flex xl:p-14'>
        <SpringLanternGarland className='absolute inset-x-0 top-0 opacity-90' />
        <div
          aria-hidden='true'
          className='zmeowo-dot-grid pointer-events-none absolute inset-0 opacity-65'
        />
        {/* Decorative Oriental Octagonal Caisson & Ancient Coin Lattice */}
        <svg
          aria-hidden='true'
          viewBox='0 0 320 320'
          fill='none'
          className='text-warning/20 pointer-events-none absolute -right-20 -bottom-20 size-[380px]'
        >
          <circle
            cx='160'
            cy='160'
            r='148'
            stroke='currentColor'
            strokeWidth='1'
          />
          <rect
            x='58'
            y='58'
            width='204'
            height='204'
            stroke='currentColor'
            strokeWidth='1'
          />
          <rect
            x='58'
            y='58'
            width='204'
            height='204'
            transform='rotate(45 160 160)'
            stroke='currentColor'
            strokeWidth='1'
          />
          <circle
            cx='160'
            cy='160'
            r='72'
            stroke='currentColor'
            strokeWidth='1'
            strokeDasharray='5 5'
          />
          <rect
            x='132'
            y='132'
            width='56'
            height='56'
            stroke='currentColor'
            strokeWidth='1'
          />
        </svg>

        <Link
          to='/'
          className='relative z-10 inline-flex items-center gap-3 self-start transition-opacity hover:opacity-85'
        >
          <div className='border-primary/30 bg-primary/10 relative flex size-9 items-center justify-center overflow-hidden rounded-lg border'>
            {loading ? (
              <Skeleton className='absolute inset-0 rounded-lg' />
            ) : (
              <img
                src={logo}
                alt={t('Logo')}
                className='size-full object-cover'
              />
            )}
          </div>
          {loading ? (
            <Skeleton className='h-6 w-24' />
          ) : (
            <span className='font-editorial text-xl font-semibold tracking-wide'>
              {displayTitle}
            </span>
          )}
        </Link>

        <div className='relative z-10 my-auto max-w-md space-y-6 py-12'>
          <span className='text-warning inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.16em] uppercase'>
            <Flower2
              className='spring-ornament text-primary size-3.5'
              aria-hidden='true'
            />
            <span>ZMEOWO // CRIMSON SPRING SALON</span>
          </span>
          <blockquote className='font-editorial text-foreground text-2xl leading-[1.45] font-semibold xl:text-[28px]'>
            {t('Steady, Low-Latency, Expressive —')}{' '}
            {t('Keep Every Scene Unbroken and In Character.')}
          </blockquote>
          <p className='text-muted-foreground text-sm leading-relaxed'>
            {t(
              'Zero-retention streaming gateway for interactive fiction and roleplay clients.'
            )}
          </p>

          <div className='border-border/70 grid gap-3 border-t pt-6 text-xs'>
            <div className='text-muted-foreground flex items-center gap-2.5'>
              <Zap className='text-primary size-4 shrink-0' />
              <span>{t('Native Prompt Cache Passthrough')}</span>
            </div>
            <div className='text-muted-foreground flex items-center gap-2.5'>
              <ShieldCheck className='text-success size-4 shrink-0' />
              <span>{t('Zero-Retention Privacy')}</span>
            </div>
            <div className='text-muted-foreground flex items-center gap-2.5'>
              <Sparkles className='text-chart-2 size-4 shrink-0' />
              <span>{t('Universal Client Compatibility')}</span>
            </div>
          </div>
        </div>

        <div className='text-muted-foreground/70 relative z-10 font-mono text-xs'>
          OpenAI · Anthropic · Gemini Compatible Relay
        </div>
      </aside>

      {/* Right Authentication Form Stage */}
      <div className='relative flex min-h-svh flex-col'>
        <SpringLanternGarland
          compact
          className='absolute inset-x-0 top-0 opacity-85 lg:hidden'
        />
        <div className='flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7'>
          <Link
            to='/'
            className='flex items-center gap-2.5 transition-opacity hover:opacity-80 lg:invisible'
          >
            <div className='border-primary/30 bg-primary/10 relative size-8 overflow-hidden rounded-lg border'>
              {loading ? (
                <Skeleton className='absolute inset-0 rounded-lg' />
              ) : (
                <img
                  src={logo}
                  alt={t('Logo')}
                  className='size-8 object-cover'
                />
              )}
            </div>
            {loading ? (
              <Skeleton className='h-6 w-24' />
            ) : (
              <h1 className='font-editorial text-lg font-semibold tracking-wide'>
                {displayTitle}
              </h1>
            )}
          </Link>

          <div className='flex items-center gap-1.5'>
            <SpringPetalsToggle />
            <DiscreetModeToggle />
            <ThemeSwitch />
          </div>
        </div>

        <div className='flex flex-1 items-center justify-center px-4 py-8 sm:px-8'>
          <div className='mx-auto flex w-full flex-col justify-center space-y-2 sm:w-[440px]'>
            {props.children}
          </div>
        </div>
      </div>
    </div>
  )
}
