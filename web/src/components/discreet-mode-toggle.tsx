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
import { Eye, EyeOff } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'

export interface DiscreetModeToggleProps {
  className?: string
}

export function DiscreetModeToggle(props: DiscreetModeToggleProps) {
  const { t } = useTranslation()
  const enabled = useDiscreetModeStore((state) => state.enabled)
  const toggle = useDiscreetModeStore((state) => state.toggle)

  useEffect(() => {
    if (enabled) {
      document.body.setAttribute('data-zmeowo-discreet', 'true')
    } else {
      document.body.removeAttribute('data-zmeowo-discreet')
    }
  }, [enabled])

  const label = enabled ? t('Exit discreet mode') : t('Discreet mode')

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={label}
            aria-pressed={enabled}
            onClick={toggle}
            className={cn(
              'size-8 transition-colors',
              enabled && 'bg-primary/12 text-primary hover:bg-primary/18',
              props.className
            )}
          />
        }
      >
        {enabled ? (
          <EyeOff className='size-[1.05rem]' aria-hidden='true' />
        ) : (
          <Eye className='size-[1.05rem]' aria-hidden='true' />
        )}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
