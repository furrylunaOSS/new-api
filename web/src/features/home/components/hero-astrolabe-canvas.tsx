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

interface LanternNode {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  kind: 'gold' | 'vermilion' | 'jade'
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

    const kinds: readonly LanternNode['kind'][] = ['gold', 'vermilion', 'jade']
    const stars: LanternNode[] = Array.from({ length: 34 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.5 + 0.65,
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
    const goldRgb = isLight ? '194, 132, 32' : '245, 204, 104'
    const vermilionRgb = isLight ? '198, 42, 36' : '240, 74, 62'
    const jadeRgb = isLight ? '42, 128, 96' : '98, 210, 162'

    const getRgbForKind = (kind: LanternNode['kind']) => {
      if (kind === 'vermilion') {
        return vermilionRgb
      }
      if (kind === 'jade') {
        return jadeRgb
      }
      return goldRgb
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.74 + (mouseX - 0.5) * 22
      const cy = height * 0.48 + (mouseY - 0.5) * 18
      const radius = Math.min(width, height) * 0.4

      // Outer rotating Oriental Compass & Palace Caisson Octagon (八角藻井铜钱纹)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)

      ctx.strokeStyle = `rgba(${goldRgb}, 0.22)`
      ctx.lineWidth = 1.05
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.setLineDash([5, 6])
      ctx.strokeStyle = `rgba(${vermilionRgb}, 0.25)`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2)
      ctx.stroke()

      // Interlocking Octagonal Caisson Squares
      ctx.setLineDash([])
      const sqSize = radius * 1.06
      ctx.strokeStyle = `rgba(${goldRgb}, 0.16)`
      ctx.strokeRect(-sqSize * 0.5, -sqSize * 0.5, sqSize, sqSize)
      ctx.save()
      ctx.rotate(Math.PI / 4)
      ctx.strokeStyle = `rgba(${vermilionRgb}, 0.18)`
      ctx.strokeRect(-sqSize * 0.5, -sqSize * 0.5, sqSize, sqSize)
      ctx.restore()

      // Inner Ancient Coin Square-in-Circle (外圆内方)
      ctx.strokeStyle = `rgba(${goldRgb}, 0.2)`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2)
      ctx.stroke()

      const coinHole = radius * 0.28
      ctx.strokeStyle = `rgba(${goldRgb}, 0.22)`
      ctx.strokeRect(-coinHole * 0.5, -coinHole * 0.5, coinHole, coinHole)

      ctx.strokeStyle = `rgba(${goldRgb}, 0.08)`
      ctx.beginPath()
      ctx.moveTo(-radius * 1.15, 0)
      ctx.lineTo(radius * 1.15, 0)
      ctx.moveTo(0, -radius * 1.15)
      ctx.lineTo(0, radius * 1.15)
      ctx.stroke()
      ctx.restore()

      // Drifting gold-spark & lantern constellation nodes
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i]
        if (!reducedMotion) {
          star.x = (star.x + star.vx + 1) % 1
          star.y = (star.y + star.vy + 1) % 1
        }
        const sx = star.x * width
        const sy = star.y * height
        const nodeRgb = getRgbForKind(star.kind)

        ctx.fillStyle = `rgba(${nodeRgb}, 0.4)`
        if (i % 4 === 0) {
          ctx.save()
          ctx.translate(sx, sy)
          ctx.rotate(Math.PI / 4)
          const d = star.r * 1.55
          ctx.fillRect(-d, -d, d * 2, d * 2)
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(sx, sy, star.r, 0, Math.PI * 2)
          ctx.fill()
        }

        for (let j = i + 1; j < stars.length; j++) {
          const peer = stars[j]
          const px = peer.x * width
          const py = peer.y * height
          const dist = Math.hypot(sx - px, sy - py)
          if (dist < 112) {
            ctx.strokeStyle = `rgba(${goldRgb}, ${(1 - dist / 112) * 0.095})`
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(px, py)
            ctx.stroke()
          }
        }
      }

      if (!reducedMotion) {
        angle += 0.0014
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
