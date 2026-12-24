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

export const CHRISTMAS_SNOW_STORAGE_KEY = 'zmeowo:christmas-snow:v1'

interface ChristmasState {
  snowEnabled: boolean
  setSnowEnabled: (enabled: boolean) => void
  toggleSnow: () => void
}

function readInitialSnowEnabled(): boolean {
  if (typeof window === 'undefined') {
    return true
  }
  try {
    return window.localStorage.getItem(CHRISTMAS_SNOW_STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

function syncSnowDomAttribute(enabled: boolean): void {
  if (typeof document === 'undefined' || !document.body) {
    return
  }
  document.body.setAttribute('data-zmeowo-snow', enabled ? 'true' : 'false')
}

function persistSnowEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    if (enabled) {
      window.localStorage.removeItem(CHRISTMAS_SNOW_STORAGE_KEY)
    } else {
      window.localStorage.setItem(CHRISTMAS_SNOW_STORAGE_KEY, 'false')
    }
  } catch {
    // Ignore storage quota or security errors
  }
}

const initialSnowEnabled = readInitialSnowEnabled()
syncSnowDomAttribute(initialSnowEnabled)

export const useChristmasStore = create<ChristmasState>((set) => ({
  snowEnabled: initialSnowEnabled,
  setSnowEnabled: (enabled: boolean) => {
    persistSnowEnabled(enabled)
    syncSnowDomAttribute(enabled)
    set({ snowEnabled: enabled })
  },
  toggleSnow: () =>
    set((state) => {
      const next = !state.snowEnabled
      persistSnowEnabled(next)
      syncSnowDomAttribute(next)
      return { snowEnabled: next }
    }),
}))
