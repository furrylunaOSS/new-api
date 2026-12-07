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
import { create } from 'zustand'

const DISCREET_STORAGE_KEY = 'zmeowo:discreet:v1'

interface DiscreetModeState {
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  toggle: () => void
}

function readInitialDiscreetMode(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(DISCREET_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function syncDiscreetDomAttribute(enabled: boolean): void {
  if (typeof document === 'undefined' || !document.body) return
  if (enabled) {
    document.body.setAttribute('data-zmeowo-discreet', 'true')
  } else {
    document.body.removeAttribute('data-zmeowo-discreet')
  }
}

function persistDiscreetMode(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (enabled) {
      window.localStorage.setItem(DISCREET_STORAGE_KEY, 'true')
    } else {
      window.localStorage.removeItem(DISCREET_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or security errors
  }
}

const initialEnabled = readInitialDiscreetMode()
syncDiscreetDomAttribute(initialEnabled)

export const useDiscreetModeStore = create<DiscreetModeState>((set) => ({
  enabled: initialEnabled,
  setEnabled: (enabled: boolean) => {
    persistDiscreetMode(enabled)
    syncDiscreetDomAttribute(enabled)
    set({ enabled })
  },
  toggle: () =>
    set((state) => {
      const next = !state.enabled
      persistDiscreetMode(next)
      syncDiscreetDomAttribute(next)
      return { enabled: next }
    }),
}))
