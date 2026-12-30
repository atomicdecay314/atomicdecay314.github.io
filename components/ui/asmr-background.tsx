'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

// Adapted from "ASMR background" by @ashishrajwaniai01:
// https://21st.dev/@ashishrajwaniai01/components/asmr-background

/** Particles on a 1440x900 screen; smaller screens get proportionally fewer. */
const DENSITY = 1000 / (1440 * 900)
const MAX_PARTICLES = 1400
const RADIUS = 280
const PULL = 0.12
const SWIRL = 0.7
/** Draws particles gently back to where they started, so the pointer leaves no holes or clumps. */
const RETURN = 0.0005
/** The vortex fades once the pointer has rested this long, so it does not churn behind text being read. */
const REST_MS = 900
/** How long the field keeps moving after the page opens or the pointer last moved, including the slow-down.
    Under five seconds (WCAG 2.2.2), and long enough for swirled shards to drift back. */
const AWAKE_MS = 4500
const SLOWING_MS = 2000
/** Still frames drawn before stopping, so the trails finish fading. */
const FADE_MS = 400
/** Physics runs at 60 steps a second whatever the screen's refresh rate. */
const STEP_MS = 1000 / 60

const BACKGROUND = '10, 10, 12'
const GLASS = '240, 245, 255'
const CHARCOAL = '80, 80, 85'
const GLOW = '110, 225, 245'

type Particle = {
  x: number
  y: number
  homeX: number
  homeY: number
  vx: number
  vy: number
  size: number
  alpha: number
  color: string
  rotation: number
  spin: number
  glow: number
}

function createParticle(width: number, height: number): Particle {
  const x = Math.random() * width
  const y = Math.random() * height
  return {
    x,
    y,
    homeX: x,
    homeY: y,
    vx: 0,
    vy: 0,
    size: Math.random() * 1.5 + 0.5,
    alpha: Math.random() * 0.4 + 0.1,
    color: Math.random() > 0.7 ? GLASS : CHARCOAL,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.05,
    glow: 0,
  }
}

/**
 * Fixed field of shards that drift as the page opens, then settle, and wake to swirl around the
 * pointer. Nothing runs while it is still. It sits behind the page, ignores input, pauses in
 * hidden tabs and is a still image under reduced motion.
 */
export function AsmrBackground({ brightWithin, className }: { /** Id of the section where it shows at full strength; elsewhere it dims. */ brightWithin?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !ctx) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, movedAt: -Infinity, strength: 0 }
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let frame = 0
    let previous = 0
    let owed = 0
    let awakeUntil = performance.now() + AWAKE_MS
    /** 1 is full speed and 0 is still. */
    let pace = 1

    function step(now: number) {
      const wanted = now - pointer.movedAt < REST_MS ? 1 : 0
      pointer.strength += (wanted - pointer.strength) * 0.05
      // Picks up quickly, and eases down along a smooth curve.
      const left = Math.min(Math.max((awakeUntil - now) / SLOWING_MS, 0), 1)
      pace = Math.min(left * left * (3 - 2 * left), pace + 0.06)

      for (const p of particles) {
        const dx = pointer.x - p.x
        const dy = pointer.y - p.y
        const dist = Math.hypot(dx, dy) || 1
        if (dist < RADIUS && pointer.strength > 0.01) {
          const force = ((RADIUS - dist) / RADIUS) * pointer.strength
          p.vx += ((dx * PULL + dy * SWIRL) / dist) * force
          p.vy += ((dy * PULL - dx * SWIRL) / dist) * force
          p.glow = Math.max(p.glow * 0.92, force * 0.7)
        } else {
          p.glow *= 0.92
        }
        p.vx = (p.vx + (p.homeX - p.x) * RETURN) * 0.95 + (Math.random() - 0.5) * 0.04
        p.vy = (p.vy + (p.homeY - p.y) * RETURN) * 0.95 + (Math.random() - 0.5) * 0.04
        p.x += p.vx * pace
        p.y += p.vy * pace
        p.rotation += (p.spin + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.05) * pace
      }
    }

    function shard(p: Particle, scale: number, fill: string) {
      const cos = Math.cos(p.rotation) * p.size * scale
      const sin = Math.sin(p.rotation) * p.size * scale
      ctx!.fillStyle = fill
      ctx!.beginPath()
      ctx!.moveTo(p.x + sin * 2.5, p.y - cos * 2.5)
      ctx!.lineTo(p.x + cos, p.y + sin)
      ctx!.lineTo(p.x - sin * 2.5, p.y + cos * 2.5)
      ctx!.lineTo(p.x - cos, p.y - sin)
      ctx!.fill()
    }

    /** `fade` below 1 leaves short trails behind moving shards. */
    function draw(fade: number) {
      ctx!.fillStyle = `rgba(${BACKGROUND}, ${fade})`
      ctx!.fillRect(0, 0, width, height)
      for (const p of particles) {
        // A soft larger shard stands in for canvas shadowBlur, which is very slow at this count.
        if (p.glow > 0.15) shard(p, 2.4, `rgba(${GLOW}, ${p.glow * 0.3})`)
        shard(p, 1, `rgba(${p.color}, ${Math.min(p.alpha + p.glow, 0.9)})`)
      }
    }

    function loop(now: number) {
      owed = Math.min(owed + now - previous, STEP_MS * 3)
      previous = now
      if (owed >= STEP_MS) {
        while (owed >= STEP_MS) {
          step(now)
          owed -= STEP_MS
        }
        draw(0.18)
      }
      frame = now < awakeUntil + FADE_MS ? requestAnimationFrame(loop) : 0
    }

    function restart() {
      cancelAnimationFrame(frame)
      frame = 0
      if (motion.matches) draw(1)
      else if (!document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    function wake() {
      awakeUntil = performance.now() + AWAKE_MS
      if (!frame) restart()
    }

    function resize() {
      const nextWidth = canvas!.clientWidth
      const nextHeight = canvas!.clientHeight
      if (nextWidth === width && nextHeight === height) return
      // Keep the field in place and stretch it, rather than scattering it afresh.
      for (const p of particles) {
        p.homeX *= nextWidth / width
        p.homeY *= nextHeight / height
        p.x = p.homeX
        p.y = p.homeY
      }
      width = nextWidth
      height = nextHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.min(MAX_PARTICLES, Math.round(width * height * DENSITY))
      particles.length = Math.min(particles.length, count)
      while (particles.length < count) particles.push(createParticle(width, height))
      draw(1)
      // Lets the still picture build back up to its usual brightness.
      if (!frame && !motion.matches) {
        awakeUntil = Math.max(awakeUntil, performance.now())
        restart()
      }
    }

    function onPointerMove(event: PointerEvent) {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.movedAt = performance.now()
      if (!motion.matches) wake()
    }

    resize()
    restart()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', restart)
    motion.addEventListener('change', restart)

    const bright = brightWithin ? document.getElementById(brightWithin) : null
    const observer = new IntersectionObserver(([entry]) => {
      canvas.style.opacity = entry.isIntersecting ? '1' : '0.35'
    }, { rootMargin: '-40% 0px 0px 0px' })
    if (bright) observer.observe(bright)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', restart)
      motion.removeEventListener('change', restart)
    }
  }, [brightWithin])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      // lvh, so the phone address bar sliding away does not resize it.
      className={cn('pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full transition-opacity duration-700', className)}
    />
  )
}
