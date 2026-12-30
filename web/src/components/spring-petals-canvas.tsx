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
import { useDiscreetModeStore } from '@/stores/discreet-mode-store'
import { useSpringFestivalStore } from '@/stores/spring-festival-store'

export interface SpringPetalsCanvasProps {
  className?: string
}

interface SpringPetalParticle {
  x: number
  y: number
  size: number
  speedY: number
  driftAmp: number
  driftFreq: number
  phase: number
  rotation: number
  rotationSpeed: number
  opacity: number
  kind: 'plum' | 'goldFoil' | 'spark'
}

function drawPlumPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.bezierCurveTo(
    size * 0.85,
    -size * 0.55,
    size * 0.72,
    size * 0.75,
    0,
    size
  )
  ctx.bezierCurveTo(
    -size * 0.72,
    size * 0.75,
    -size * 0.85,
    -size * 0.55,
    0,
    -size
  )
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function SpringPetalsCanvas(props: SpringPetalsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const petalsEnabled = useSpringFestivalStore((state) => state.petalsEnabled)
  const discreetEnabled = useDiscreetModeStore((state) => state.enabled)

  useEffect(() => {
    if (!petalsEnabled || discreetEnabled) {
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

    const count = Math.min(46, Math.max(22, Math.floor(width / 38)))
    const kinds: readonly SpringPetalParticle['kind'][] = [
      'plum',
      'goldFoil',
      'spark',
    ]
    const particles: SpringPetalParticle[] = Array.from(
      { length: count },
      (_, idx) => {
        const kind = kinds[idx % kinds.length]
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          size:
            kind === 'plum'
              ? Math.random() * 2.8 + 3.4
              : Math.random() * 2.2 + 1.4,
          speedY: Math.random() * 0.48 + 0.26,
          driftAmp: Math.random() * 0.52 + 0.22,
          driftFreq: Math.random() * 0.015 + 0.007,
          phase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.022,
          opacity:
            kind === 'plum'
              ? Math.random() * 0.26 + 0.26
              : Math.random() * 0.34 + 0.24,
          kind,
        }
      }
    )

    const isLight = resolvedTheme === 'light'
    const plumRgb = isLight ? '212, 52, 48' : '242, 78, 72'
    const goldRgb = isLight ? '198, 138, 36' : '248, 208, 108'

    const drawFrame = () => {
      if (document.hidden) {
        frameId = window.requestAnimationFrame(drawFrame)
        return
      }

      ctx.clearRect(0, 0, width, height)
      tick += 1

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.y += p.speedY
        p.x += Math.sin(tick * p.driftFreq + p.phase) * p.driftAmp
        p.rotation += p.rotationSpeed

        if (p.y > height + 14) {
          p.y = -12
          p.x = Math.random() * width
        }
        if (p.x > width + 14) {
          p.x = -12
        } else if (p.x < -14) {
          p.x = width + 12
        }

        if (p.kind === 'plum') {
          ctx.fillStyle = `rgba(${plumRgb}, ${p.opacity})`
          drawPlumPetal(ctx, p.x, p.y, p.size, p.rotation)
        } else if (p.kind === 'goldFoil') {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rotation)
          const shimmer = 0.55 + 0.45 * Math.sin(tick * 0.06 + p.phase)
          ctx.fillStyle = `rgba(${goldRgb}, ${p.opacity * shimmer})`
          ctx.fillRect(-p.size * 0.8, -p.size * 0.5, p.size * 1.6, p.size)
          ctx.restore()
        } else {
          ctx.fillStyle = `rgba(${goldRgb}, ${p.opacity})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2)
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
  }, [petalsEnabled, discreetEnabled, resolvedTheme])

  if (!petalsEnabled || discreetEnabled) {
    return null
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      data-slot='spring-petals-canvas'
      className={cn(
        'spring-ornament pointer-events-none fixed inset-0 z-30 size-full',
        props.className
      )}
    />
  )
}
