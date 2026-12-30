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

export const SPRING_PETALS_STORAGE_KEY = 'zmeowo:spring-petals:v1'

interface SpringFestivalState {
  petalsEnabled: boolean
  setPetalsEnabled: (enabled: boolean) => void
  togglePetals: () => void
}

function readInitialPetalsEnabled(): boolean {
  if (typeof window === 'undefined') {
    return true
  }
  try {
    return window.localStorage.getItem(SPRING_PETALS_STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

function syncPetalsDomAttribute(enabled: boolean): void {
  if (typeof document === 'undefined' || !document.body) {
    return
  }
  document.body.setAttribute('data-zmeowo-petals', enabled ? 'true' : 'false')
}

function persistPetalsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    if (enabled) {
      window.localStorage.removeItem(SPRING_PETALS_STORAGE_KEY)
    } else {
      window.localStorage.setItem(SPRING_PETALS_STORAGE_KEY, 'false')
    }
  } catch {
    // Ignore storage quota or security errors
  }
}

const initialPetalsEnabled = readInitialPetalsEnabled()
syncPetalsDomAttribute(initialPetalsEnabled)

export const useSpringFestivalStore = create<SpringFestivalState>((set) => ({
  petalsEnabled: initialPetalsEnabled,
  setPetalsEnabled: (enabled: boolean) => {
    persistPetalsEnabled(enabled)
    syncPetalsDomAttribute(enabled)
    set({ petalsEnabled: enabled })
  },
  togglePetals: () =>
    set((state) => {
      const next = !state.petalsEnabled
      persistPetalsEnabled(next)
      syncPetalsDomAttribute(next)
      return { petalsEnabled: next }
    }),
}))
