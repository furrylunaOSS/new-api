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
import { ArrowRight, Flower2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { Button } from '@/components/ui/button'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()

  if (props.isAuthenticated) {
    return null
  }

  return (
    <section className='zmeowo-aurora-backdrop border-border/50 relative z-10 overflow-hidden border-t px-6 py-24 md:py-32'>
      <AnimateInView
        className='mx-auto max-w-2xl text-center'
        animation='scale-in'
      >
        <p className='text-warning mb-3 inline-flex items-center justify-center gap-2 font-mono text-xs font-medium tracking-[0.16em] uppercase'>
          <Flower2
            className='spring-ornament text-primary size-3.5'
            aria-hidden='true'
          />
          <span>ZMEOWO // CRIMSON SPRING GATEWAY</span>
          <Flower2
            className='spring-ornament text-primary size-3.5'
            aria-hidden='true'
          />
        </p>
        <h2 className='font-editorial text-2xl leading-snug font-semibold tracking-tight md:text-4xl'>
          {t('Ready to begin')}
          <br />
          <span className='from-primary via-warning to-chart-4 bg-linear-to-r bg-clip-text text-transparent'>
            {t('the next chapter?')}
          </span>
        </h2>
        <p className='text-muted-foreground mx-auto mt-5 max-w-md text-sm leading-relaxed md:text-base'>
          {t(
            'Create an account in seconds, connect SillyTavern or test directly in the browser Playground with full prompt-cache transparency.'
          )}
        </p>
        <div className='mt-8 flex items-center justify-center gap-3'>
          <Button
            className='group h-11 rounded-lg px-5'
            render={<Link to='/sign-up' />}
          >
            {t('Get Started')}
            <ArrowRight className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
          </Button>
          <Button
            variant='outline'
            className='border-border/70 hover:border-primary/45 hover:bg-primary/8 h-11 rounded-lg px-5'
            render={<Link to='/pricing' />}
          >
            {t('View Pricing')}
          </Button>
        </div>
      </AnimateInView>
    </section>
  )
}
