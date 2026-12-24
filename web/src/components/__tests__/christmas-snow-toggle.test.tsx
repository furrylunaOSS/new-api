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
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/context/theme-provider'
import {
  CHRISTMAS_SNOW_STORAGE_KEY,
  useChristmasStore,
} from '@/stores/christmas-store'
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'

import { ChristmasSnowToggle } from '../christmas-snow-toggle'
import { ChristmasSnowfall } from '../christmas-snowfall'

beforeEach(() => {
  localStorage.clear()
  useChristmasStore.getState().setSnowEnabled(true)
  useDiscreetModeStore.getState().setEnabled(false)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  useChristmasStore.getState().setSnowEnabled(true)
  useDiscreetModeStore.getState().setEnabled(false)
})

describe('ChristmasSnowToggle & ChristmasSnowfall', () => {
  it('toggles snowfall state, body data attribute, and localStorage persistence when clicked', async () => {
    const user = userEvent.setup()
    render(
      <TooltipProvider>
        <ChristmasSnowToggle />
      </TooltipProvider>
    )

    const toggleBtn = screen.getByRole('button')
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')
    expect(document.body).toHaveAttribute('data-zmeowo-snow', 'true')

    await user.click(toggleBtn)

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')
    expect(document.body).toHaveAttribute('data-zmeowo-snow', 'false')
    expect(localStorage.getItem(CHRISTMAS_SNOW_STORAGE_KEY)).toBe('false')

    await user.click(toggleBtn)

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')
    expect(document.body).toHaveAttribute('data-zmeowo-snow', 'true')
    expect(localStorage.getItem(CHRISTMAS_SNOW_STORAGE_KEY)).toBeNull()
  })

  it('unmounts snowfall canvas when snowfall is disabled or discreet mode is enabled', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)

    const view = render(
      <ThemeProvider>
        <ChristmasSnowfall />
      </ThemeProvider>
    )

    expect(
      view.container.querySelector('[data-slot="christmas-snowfall"]')
    ).not.toBeNull()

    useChristmasStore.getState().setSnowEnabled(false)
    view.rerender(
      <ThemeProvider>
        <ChristmasSnowfall />
      </ThemeProvider>
    )
    expect(
      view.container.querySelector('[data-slot="christmas-snowfall"]')
    ).toBeNull()

    useChristmasStore.getState().setSnowEnabled(true)
    useDiscreetModeStore.getState().setEnabled(true)
    view.rerender(
      <ThemeProvider>
        <ChristmasSnowfall />
      </ThemeProvider>
    )
    expect(
      view.container.querySelector('[data-slot="christmas-snowfall"]')
    ).toBeNull()
  })
})
