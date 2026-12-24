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
import { useEffect, useRef } from 'react'

import { useTheme } from '@/context/theme-provider'
import { cn } from '@/lib/utils'
import { useChristmasStore } from '@/stores/christmas-store'
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'

export interface ChristmasSnowfallProps {
  className?: string
}

interface SnowflakeParticle {
  x: number
  y: number
  radius: number
  speedY: number
  driftAmp: number
  driftFreq: number
  phase: number
  rotation: number
  rotationSpeed: number
  opacity: number
  crystalline: boolean
  golden: boolean
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.beginPath()
  for (let arm = 0; arm < 6; arm++) {
    const theta = (arm * Math.PI) / 3
    const cos = Math.cos(theta)
    const sin = Math.sin(theta)
    const tipX = cos * radius
    const tipY = sin * radius
    ctx.moveTo(0, 0)
    ctx.lineTo(tipX, tipY)

    const branchOrigin = radius * 0.56
    const branchLen = radius * 0.34
    const bx = cos * branchOrigin
    const by = sin * branchOrigin
    const leftAngle = theta + Math.PI / 5
    const rightAngle = theta - Math.PI / 5
    ctx.moveTo(bx, by)
    ctx.lineTo(
      bx + Math.cos(leftAngle) * branchLen,
      by + Math.sin(leftAngle) * branchLen
    )
    ctx.moveTo(bx, by)
    ctx.lineTo(
      bx + Math.cos(rightAngle) * branchLen,
      by + Math.sin(rightAngle) * branchLen
    )
  }
  ctx.stroke()
  ctx.restore()
}

export function ChristmasSnowfall(props: ChristmasSnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const snowEnabled = useChristmasStore((state) => state.snowEnabled)
  const discreetEnabled = useDiscreetModeStore((state) => state.enabled)

  useEffect(() => {
    if (!snowEnabled || discreetEnabled) {
      return
    }
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )
    if (reducedMotionQuery.matches) {
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return
    }

    let width = 0
    let height = 0
    let frameId = 0
    let tick = 0

    const resize = () => {
      width = canvas.width = Math.max(1, window.innerWidth)
      height = canvas.height = Math.max(1, window.innerHeight)
    }

    resize()

    const flakeCount = Math.min(54, Math.max(26, Math.floor(width / 32)))
    const flakes: SnowflakeParticle[] = Array.from(
      { length: flakeCount },
      (_, idx) => {
        const crystalline = idx % 4 === 0
        const golden = !crystalline && idx % 9 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: crystalline
            ? Math.random() * 2.6 + 3.1
            : Math.random() * 1.9 + 1.0,
          speedY: crystalline
            ? Math.random() * 0.42 + 0.34
            : Math.random() * 0.55 + 0.25,
          driftAmp: Math.random() * 0.45 + 0.18,
          driftFreq: Math.random() * 0.014 + 0.006,
          phase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.012,
          opacity: crystalline
            ? Math.random() * 0.28 + 0.32
            : Math.random() * 0.32 + 0.18,
          crystalline,
          golden,
        }
      }
    )

    const isLight = resolvedTheme === 'light'
    const snowRgb = isLight ? '94, 134, 122' : '250, 247, 238'
    const goldRgb = isLight ? '196, 136, 48' : '240, 206, 128'

    const drawFrame = () => {
      if (document.hidden) {
        frameId = window.requestAnimationFrame(drawFrame)
        return
      }

      ctx.clearRect(0, 0, width, height)
      tick += 1

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i]
        flake.y += flake.speedY
        flake.x +=
          Math.sin(tick * flake.driftFreq + flake.phase) * flake.driftAmp
        flake.rotation += flake.rotationSpeed

        if (flake.y > height + 12) {
          flake.y = -10
          flake.x = Math.random() * width
        }
        if (flake.x > width + 12) {
          flake.x = -10
        } else if (flake.x < -12) {
          flake.x = width + 10
        }

        const rgb = flake.golden ? goldRgb : snowRgb
        if (flake.crystalline) {
          ctx.strokeStyle = `rgba(${rgb}, ${flake.opacity})`
          ctx.lineWidth = 1
          drawCrystalFlake(ctx, flake.x, flake.y, flake.radius, flake.rotation)
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${flake.opacity})`
          ctx.beginPath()
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      frameId = window.requestAnimationFrame(drawFrame)
    }

    window.addEventListener('resize', resize, { passive: true })
    frameId = window.requestAnimationFrame(drawFrame)

    return () => {
      window.removeEventListener('resize', resize)
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [snowEnabled, discreetEnabled, resolvedTheme])

  if (!snowEnabled || discreetEnabled) {
    return null
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      data-slot='christmas-snowfall'
      className={cn(
        'christmas-ornament pointer-events-none fixed inset-0 z-30 size-full',
        props.className
      )}
    />
  )
}
