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
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'

import { DiscreetModeToggle } from '../discreet-mode-toggle'

beforeEach(() => {
  localStorage.clear()
  useDiscreetModeStore.getState().setEnabled(false)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  useDiscreetModeStore.getState().setEnabled(false)
})

describe('DiscreetModeToggle', () => {
  it('toggles body discreet attribute and aria-pressed state when clicked', async () => {
    const user = userEvent.setup()
    render(
      <TooltipProvider>
        <DiscreetModeToggle />
      </TooltipProvider>
    )

    const toggleBtn = screen.getByRole('button')
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')
    expect(document.body).not.toHaveAttribute('data-zmeowo-discreet')

    await user.click(toggleBtn)

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')
    expect(document.body).toHaveAttribute('data-zmeowo-discreet', 'true')
    expect(localStorage.getItem('zmeowo:discreet:v1')).toBe('true')

    await user.click(toggleBtn)

    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')
    expect(document.body).not.toHaveAttribute('data-zmeowo-discreet')
    expect(localStorage.getItem('zmeowo:discreet:v1')).toBeNull()
  })
})
