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
import { Snowflake } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useChristmasStore } from '@/stores/christmas-store'

export interface ChristmasSnowToggleProps {
  className?: string
}

export function ChristmasSnowToggle(props: ChristmasSnowToggleProps) {
  const { t } = useTranslation()
  const snowEnabled = useChristmasStore((state) => state.snowEnabled)
  const toggleSnow = useChristmasStore((state) => state.toggleSnow)

  useEffect(() => {
    document.body.setAttribute(
      'data-zmeowo-snow',
      snowEnabled ? 'true' : 'false'
    )
  }, [snowEnabled])

  const label = snowEnabled
    ? t('Disable snowfall effect')
    : t('Enable snowfall effect')

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={label}
            aria-pressed={snowEnabled}
            onClick={toggleSnow}
            className={cn(
              'christmas-ornament size-8 transition-colors',
              snowEnabled && 'bg-primary/12 text-primary hover:bg-primary/18',
              props.className
            )}
          />
        }
      >
        <Snowflake
          className={cn(
            'size-[1.02rem] transition-transform duration-300',
            snowEnabled && 'rotate-12'
          )}
          aria-hidden='true'
        />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
