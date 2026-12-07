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
}

export function HeroAstrolabeCanvas(props: HeroAstrolabeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let mouseX = 0.72
    let mouseY = 0.46
    let angle = 0
    let frameId = 0

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const stars: StarNode[] = Array.from({ length: 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.5,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: (Math.random() - 0.5) * 0.00022,
    }))

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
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
    const goldRgb = isLight ? '143, 97, 36' : '220, 179, 118'
    const roseRgb = isLight ? '161, 40, 63' : '217, 100, 124'

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.74 + (mouseX - 0.5) * 22
      const cy = height * 0.48 + (mouseY - 0.5) * 18
      const radius = Math.min(width, height) * 0.4

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)

      ctx.strokeStyle = `rgba(${goldRgb}, 0.16)`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.setLineDash([3, 7])
      ctx.strokeStyle = `rgba(${roseRgb}, 0.18)`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2)
      ctx.stroke()

      ctx.setLineDash([])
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

        ctx.fillStyle = `rgba(${goldRgb}, 0.32)`
        ctx.beginPath()
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2)
        ctx.fill()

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
        angle += 0.0016
        frameId = window.requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      if (frameId) window.cancelAnimationFrame(frameId)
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
