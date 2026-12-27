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
import { Flower2 } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useSpringFestivalStore } from '@/stores/spring-festival-store'

export interface SpringPetalsToggleProps {
  className?: string
}

export function SpringPetalsToggle(props: SpringPetalsToggleProps) {
  const { t } = useTranslation()
  const petalsEnabled = useSpringFestivalStore((state) => state.petalsEnabled)
  const togglePetals = useSpringFestivalStore((state) => state.togglePetals)

  useEffect(() => {
    document.body.setAttribute(
      'data-zmeowo-petals',
      petalsEnabled ? 'true' : 'false'
    )
  }, [petalsEnabled])

  const label = petalsEnabled
    ? t('Disable plum blossom & gold foil')
    : t('Enable plum blossom & gold foil')

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={label}
            aria-pressed={petalsEnabled}
            onClick={togglePetals}
            className={cn(
              'spring-ornament size-8 transition-colors',
              petalsEnabled && 'bg-primary/14 text-warning hover:bg-primary/20',
              props.className
            )}
          />
        }
      >
        <Flower2
          className={cn(
            'size-[1.02rem] transition-transform duration-300',
            petalsEnabled && 'rotate-12'
          )}
          aria-hidden='true'
        />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
