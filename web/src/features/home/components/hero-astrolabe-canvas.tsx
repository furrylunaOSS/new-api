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

export interface HeroAstrolabeCanvasProps {
  className?: string
}

interface StarNode {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  kind: 'gold' | 'crimson' | 'pine'
}

function drawNorthStar(
  ctx: CanvasRenderingContext2D,
  outerRadius: number,
  innerRadius: number
): void {
  ctx.beginPath()
  for (let i = 0; i < 16; i++) {
    const theta = (i * Math.PI) / 8
    let rad = innerRadius
    if (i % 4 === 0) {
      rad = outerRadius
    } else if (i % 2 === 0) {
      rad = outerRadius * 0.62
    }
    const px = Math.cos(theta) * rad
    const py = Math.sin(theta) * rad
    if (i === 0) {
      ctx.moveTo(px, py)
    } else {
      ctx.lineTo(px, py)
    }
  }
  ctx.closePath()
  ctx.stroke()
}

export function HeroAstrolabeCanvas(props: HeroAstrolabeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return
    }

    let width = 0
    let height = 0
    let mouseX = 0.72
    let mouseY = 0.46
    let angle = 0
    let frameId = 0

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const kinds: readonly StarNode['kind'][] = ['gold', 'crimson', 'pine']
    const stars: StarNode[] = Array.from({ length: 34 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.5 + 0.6,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: (Math.random() - 0.5) * 0.00022,
      kind: kinds[index % kinds.length],
    }))

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) {
        return
      }
      const rect = parent.getBoundingClientRect()
      width = canvas.width = Math.max(1, Math.floor(rect.width))
      height = canvas.height = Math.max(1, Math.floor(rect.height))
    }

    const onMouseMove = (event: MouseEvent) => {
      mouseX = event.clientX / Math.max(1, window.innerWidth)
      mouseY = event.clientY / Math.max(1, window.innerHeight)
    }

    resize()
    window.addEventListener('resize', resize)
    if (!reducedMotion) {
      window.addEventListener('mousemove', onMouseMove, { passive: true })
    }

    const isLight = resolvedTheme === 'light'
    const goldRgb = isLight ? '184, 126, 38' : '236, 198, 118'
    const crimsonRgb = isLight ? '185, 38, 44' : '232, 78, 72'
    const pineRgb = isLight ? '38, 118, 82' : '92, 198, 146'

    const getRgbForKind = (kind: StarNode['kind']) => {
      if (kind === 'crimson') {
        return crimsonRgb
      }
      if (kind === 'pine') {
        return pineRgb
      }
      return goldRgb
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.74 + (mouseX - 0.5) * 22
      const cy = height * 0.48 + (mouseY - 0.5) * 18
      const radius = Math.min(width, height) * 0.4

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)

      // Outer golden Yuletide celestial ring
      ctx.strokeStyle = `rgba(${goldRgb}, 0.18)`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      // Middle Holly Crimson dashed ring
      ctx.setLineDash([4, 7])
      ctx.strokeStyle = `rgba(${crimsonRgb}, 0.22)`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2)
      ctx.stroke()

      // Inner Nord Pine Evergreen ring
      ctx.setLineDash([2, 6])
      ctx.strokeStyle = `rgba(${pineRgb}, 0.2)`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.54, 0, Math.PI * 2)
      ctx.stroke()

      // Bethlehem / North Star rose at astrolabe center
      ctx.setLineDash([])
      ctx.strokeStyle = `rgba(${goldRgb}, 0.16)`
      drawNorthStar(ctx, radius * 0.22, radius * 0.05)

      ctx.strokeStyle = `rgba(${goldRgb}, 0.09)`
      ctx.beginPath()
      ctx.moveTo(-radius * 1.15, 0)
      ctx.lineTo(radius * 1.15, 0)
      ctx.moveTo(0, -radius * 1.15)
      ctx.lineTo(0, radius * 1.15)
      ctx.stroke()
      ctx.restore()

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i]
        if (!reducedMotion) {
          star.x = (star.x + star.vx + 1) % 1
          star.y = (star.y + star.vy + 1) % 1
        }
        const sx = star.x * width
        const sy = star.y * height
        const nodeRgb = getRgbForKind(star.kind)

        ctx.fillStyle = `rgba(${nodeRgb}, 0.36)`
        ctx.beginPath()
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2)
        ctx.fill()

        if (i % 4 === 0) {
          ctx.strokeStyle = `rgba(${nodeRgb}, 0.28)`
          ctx.lineWidth = 0.85
          const arm = star.r * 2.4
          ctx.beginPath()
          ctx.moveTo(sx - arm, sy)
          ctx.lineTo(sx + arm, sy)
          ctx.moveTo(sx, sy - arm)
          ctx.lineTo(sx, sy + arm)
          ctx.stroke()
        }

        for (let j = i + 1; j < stars.length; j++) {
          const peer = stars[j]
          const px = peer.x * width
          const py = peer.y * height
          const dist = Math.hypot(sx - px, sy - py)
          if (dist < 110) {
            ctx.strokeStyle = `rgba(${goldRgb}, ${(1 - dist / 110) * 0.085})`
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(px, py)
            ctx.stroke()
          }
        }
      }

      if (!reducedMotion) {
        angle += 0.0015
        frameId = window.requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [resolvedTheme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 size-full',
        props.className
      )}
    />
  )
}
