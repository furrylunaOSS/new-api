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

import { cn } from '@/lib/utils'

import type { DrawCount, DrawPhase, LuckyTierConfig } from '../types'

export interface ArcanaFxCanvasProps {
  phase: DrawPhase
  activeTier: LuckyTierConfig
  drawCount: DrawCount
  burstKey: number
  className?: string
}

interface AmbientMote {
  x: number
  y: number
  r: number
  vy: number
  phase: number
  color: string
}

interface VortexComet {
  angle: number
  dist: number
  speed: number
  angularVel: number
  size: number
  color: string
}

interface BurstParticle {
  x: number
  y: number
  vx: number
  vy: number
  prevX: number
  prevY: number
  size: number
  rotation: number
  vRot: number
  alpha: number
  decay: number
  color: string
  shape: 'star' | 'goldFoil' | 'fireworkSpark'
}

interface Shockwave {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  lineWidth: number
  colorRgb: string
}

function drawFourPointStar(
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
  const inner = size * 0.28
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const r = i % 2 === 0 ? size : inner
    const px = Math.cos(angle) * r
    const py = Math.sin(angle) * r
    if (i === 0) {
      ctx.moveTo(px, py)
    } else {
      ctx.lineTo(px, py)
    }
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function ArcanaFxCanvas(props: ArcanaFxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef<DrawPhase>(props.phase)
  const tierRef = useRef<LuckyTierConfig>(props.activeTier)
  const drawCountRef = useRef<DrawCount>(props.drawCount)
  const triggerRef = useRef<(() => void) | null>(null)
  const summonSpawnRef = useRef<(() => void) | null>(null)

  phaseRef.current = props.phase
  tierRef.current = props.activeTier
  drawCountRef.current = props.drawCount

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reducedMotion) {
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return
    }

    let width = 1
    let height = 1
    let dpr = 1
    let frameId = 0
    let tick = 0
    let coreCharge = 0
    let rayOpacity = 0

    const ambientColors = ['#ffd86b', '#ff5247', '#ffe8a8', '#ffb347']
    const salvoTimers: number[] = []
    let motes: AmbientMote[] = []
    let comets: VortexComet[] = []
    let particles: BurstParticle[] = []
    let shockwaves: Shockwave[] = []

    const clearSalvos = () => {
      for (const timer of salvoTimers) {
        window.clearTimeout(timer)
      }
      salvoTimers.length = 0
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) {
        return
      }
      const rect = parent.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (motes.length === 0) {
        motes = Array.from({ length: 42 }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.9 + 0.8,
          vy: Math.random() * 0.36 + 0.16,
          phase: Math.random() * Math.PI * 2,
          color: ambientColors[i % ambientColors.length],
        }))
      }
    }

    resize()

    const spawnFireworkShell = (
      originX: number,
      originY: number,
      count: number,
      speedScale: number,
      tier: LuckyTierConfig
    ) => {
      const shapes: readonly BurstParticle['shape'][] = [
        'fireworkSpark',
        'star',
        'goldFoil',
      ]
      for (let idx = 0; idx < count; idx++) {
        const theta =
          (idx / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28
        const velocity = speedScale * (0.32 + Math.random() * 0.82)
        particles.push({
          x: originX,
          y: originY,
          prevX: originX,
          prevY: originY,
          vx: Math.cos(theta) * velocity,
          vy: Math.sin(theta) * velocity - Math.random() * 1.2,
          size:
            idx % 5 === 0
              ? Math.random() * 4.8 + 4.0
              : Math.random() * 3.1 + 1.8,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          alpha: 1,
          decay: Math.random() * 0.009 + 0.0055,
          color: tier.particlePalette[idx % tier.particlePalette.length],
          shape: shapes[idx % shapes.length],
        })
      }

      shockwaves.push({
        x: originX,
        y: originY,
        radius: 10,
        maxRadius: Math.min(width, height) * 0.34,
        alpha: 0.72,
        lineWidth: 2.2,
        colorRgb: tier.glowRgb,
      })
    }

    summonSpawnRef.current = () => {
      clearSalvos()
      const tier = tierRef.current
      const maxR = Math.min(width, height) * 0.5
      coreCharge = 0.1
      comets = Array.from({ length: 72 }, (_, idx) => ({
        angle: (idx / 72) * Math.PI * 2 + Math.random() * 0.3,
        dist: maxR * (0.42 + Math.random() * 0.65),
        speed: 2.4 + Math.random() * 3.0,
        angularVel: 0.052 + Math.random() * 0.038,
        size: Math.random() * 2.5 + 1.3,
        color: tier.particlePalette[idx % tier.particlePalette.length],
      }))
    }

    triggerRef.current = () => {
      clearSalvos()
      const tier = tierRef.current
      const countMode = drawCountRef.current
      const cx = width * 0.5
      const cy = height * 0.46
      comets = []
      coreCharge = 0
      if (tier.isCelestial) {
        rayOpacity = 0.94
      } else if (tier.isHighRarity) {
        rayOpacity = 0.78
      } else {
        rayOpacity = 0.52
      }

      const baseMax = Math.min(width, height) * 0.54
      shockwaves = Array.from({ length: tier.shockwaveRings }, (_, idx) => ({
        x: cx,
        y: cy,
        radius: 16 + idx * 14,
        maxRadius: baseMax * (0.85 + idx * 0.24),
        alpha: 0.88 - idx * 0.15,
        lineWidth: 3.4 - idx * 0.55,
        colorRgb: idx % 2 === 0 ? tier.glowRgb : tier.secondaryGlowRgb,
      }))

      let baseSpeed = 9.0
      if (tier.isCelestial) {
        baseSpeed = 14.0
      } else if (tier.isHighRarity) {
        baseSpeed = 11.6
      }
      particles = []
      spawnFireworkShell(cx, cy, tier.burstParticles, baseSpeed, tier)

      // Additional staggered New Year aerial firework shells for multi-pull or SSR/UR
      let extraSalvos = tier.fireworkSalvos - 1
      if (countMode === 5) {
        extraSalvos = Math.max(extraSalvos, 3)
      } else if (countMode === 10) {
        extraSalvos = Math.max(extraSalvos, 5)
      }

      const salvoSpots = [
        [0.2, 0.26],
        [0.8, 0.24],
        [0.28, 0.36],
        [0.72, 0.34],
        [0.5, 0.2],
        [0.16, 0.44],
      ] as const

      for (let s = 0; s < extraSalvos; s++) {
        const spot = salvoSpots[s % salvoSpots.length]
        const timerId = window.setTimeout(() => {
          spawnFireworkShell(
            width * spot[0],
            height * spot[1],
            58,
            9.2,
            tier
          )
        }, 210 * (s + 1))
        salvoTimers.push(timerId)
      }
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)
      tick += 1
      const cx = width * 0.5
      const cy = height * 0.46
      const currentPhase = phaseRef.current
      const tier = tierRef.current

      // 1. Rising lantern sparks & golden embers
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]
        m.y -= m.vy
        m.x += Math.sin(tick * 0.016 + m.phase) * 0.28
        if (m.y < -8) {
          m.y = height + 8
          m.x = Math.random() * width
        }
        ctx.globalAlpha = 0.24 + 0.24 * Math.sin(tick * 0.045 + m.phase)
        ctx.fillStyle = m.color
        if (i % 3 === 0) {
          drawFourPointStar(ctx, m.x, m.y, m.r * 2.2, tick * 0.012)
        } else {
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // 2. Imperial golden sunbeams behind revealed fortune cards
      if (
        (currentPhase === 'revealing' || currentPhase === 'revealed') &&
        rayOpacity > 0.04
      ) {
        let targetOpacity = 0.15
        if (tier.isCelestial) {
          targetOpacity = 0.35
        } else if (tier.isHighRarity) {
          targetOpacity = 0.25
        }
        rayOpacity += (targetOpacity - rayOpacity) * 0.035
        const rayLen = Math.min(width, height) * 0.56

        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(tick * 0.0026)
        for (let r = 0; r < tier.godRayCount; r++) {
          const a0 = (r / tier.godRayCount) * Math.PI * 2
          const halfSpread = Math.PI / (tier.godRayCount * 2.4)
          const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, rayLen)
          const rgb = r % 2 === 0 ? tier.glowRgb : tier.secondaryGlowRgb
          grad.addColorStop(0, `rgba(${rgb}, ${rayOpacity})`)
          grad.addColorStop(0.6, `rgba(${rgb}, ${rayOpacity * 0.36})`)
          grad.addColorStop(1, `rgba(${rgb}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.arc(0, 0, rayLen, a0 - halfSpread, a0 + halfSpread)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      } else {
        rayOpacity *= 0.9
      }

      // 3. Summoning dragon-fire spiral vortex
      if (currentPhase === 'summoning') {
        coreCharge = Math.min(1, coreCharge + 0.02)
        const coreRadius = 36 + coreCharge * 80
        const coreGrad = ctx.createRadialGradient(
          cx,
          cy,
          2,
          cx,
          cy,
          coreRadius
        )
        coreGrad.addColorStop(
          0,
          `rgba(255, 248, 215, ${0.42 + coreCharge * 0.5})`
        )
        coreGrad.addColorStop(
          0.48,
          `rgba(${tier.glowRgb}, ${0.26 + coreCharge * 0.4})`
        )
        coreGrad.addColorStop(1, `rgba(${tier.glowRgb}, 0)`)
        ctx.fillStyle = coreGrad
        ctx.beginPath()
        ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2)
        ctx.fill()

        for (let i = 0; i < comets.length; i++) {
          const c = comets[i]
          const prevX = cx + Math.cos(c.angle) * c.dist
          const prevY = cy + Math.sin(c.angle) * c.dist
          c.angle += c.angularVel * (1 + coreCharge * 1.45)
          c.dist = Math.max(6, c.dist - c.speed * (0.95 + coreCharge * 1.5))
          if (c.dist <= 10) {
            c.dist = Math.min(width, height) * (0.4 + Math.random() * 0.25)
          }
          const nx = cx + Math.cos(c.angle) * c.dist
          const ny = cy + Math.sin(c.angle) * c.dist

          ctx.strokeStyle = c.color
          ctx.globalAlpha = 0.78
          ctx.lineWidth = c.size * 0.85
          ctx.beginPath()
          ctx.moveTo(prevX, prevY)
          ctx.lineTo(nx, ny)
          ctx.stroke()

          ctx.fillStyle = '#fff5d4'
          ctx.globalAlpha = 0.94
          ctx.beginPath()
          ctx.arc(nx, ny, c.size * 0.65, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      // 4. Shockwave halos
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i]
        sw.radius += (sw.maxRadius - sw.radius) * 0.088 + 1.8
        sw.alpha *= 0.942
        if (sw.alpha <= 0.02 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1)
          continue
        }
        ctx.strokeStyle = `rgba(${sw.colorRgb}, ${sw.alpha})`
        ctx.lineWidth = sw.lineWidth
        ctx.beginPath()
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 5. Aerial firework trails, 4-point stars & red-gold foil confetti
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.prevX = p.x
        p.prevY = p.y
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.958
        p.vy = p.vy * 0.958 + 0.068
        p.rotation += p.vRot
        p.alpha -= p.decay
        if (p.alpha <= 0.01) {
          particles.splice(i, 1)
          continue
        }

        ctx.globalAlpha = Math.max(0, p.alpha)
        if (p.shape === 'fireworkSpark') {
          ctx.strokeStyle = p.color
          ctx.lineWidth = Math.max(1.2, p.size * 0.52)
          ctx.beginPath()
          ctx.moveTo(p.prevX, p.prevY)
          ctx.lineTo(p.x, p.y)
          ctx.stroke()

          ctx.fillStyle = '#fff9de'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.shape === 'star') {
          ctx.fillStyle = p.color
          drawFourPointStar(ctx, p.x, p.y, p.size * 1.4, p.rotation)
        } else {
          ctx.fillStyle = p.color
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rotation)
          const flutter = Math.cos(tick * 0.15 + i) * p.size * 0.78
          ctx.fillRect(
            -p.size,
            -flutter * 0.5,
            p.size * 2.0,
            Math.max(1.6, Math.abs(flutter))
          )
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1

      frameId = window.requestAnimationFrame(drawFrame)
    }

    window.addEventListener('resize', resize, { passive: true })
    frameId = window.requestAnimationFrame(drawFrame)

    return () => {
      clearSalvos()
      window.removeEventListener('resize', resize)
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  useEffect(() => {
    if (props.phase === 'summoning') {
      summonSpawnRef.current?.()
    }
  }, [props.phase, props.burstKey])

  useEffect(() => {
    if (
      props.burstKey > 0 &&
      (props.phase === 'revealing' || props.phase === 'revealed')
    ) {
      triggerRef.current?.()
    }
  }, [props.burstKey, props.phase])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className={cn(
        'pointer-events-none absolute inset-0 z-20 size-full',
        props.className
      )}
    />
  )
}
