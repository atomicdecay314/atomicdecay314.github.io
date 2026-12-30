'use client'

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useRouter } from 'next/navigation'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { coverSizes, previewSrcSet } from '@/lib/previews'
import { projectPath, type Project } from '@/lib/site'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { ProjectActions } from './project-actions'
import { ProjectCover } from './project-cover'

/** Horizontal slices per card; enough for the bend to read as a smooth curve. */
const SLICES = 16
/** How much of the previous and next card shows at the edges, as a share of the stage. */
const SLIVER = 0.08
/** Less on phones, where the centre card needs the room. */
const PHONE_SLIVER = 0.06
/** On tall windows neighbours move in to keep this gap, but never show more than PEEK of themselves. */
const MAX_GAP = 64
const PEEK = 0.25
/** How dark the cards either side of the centre one are. */
const SHADE = 0.6
/** Page scroll per project, in svh. Used by touch, the scrollbar and page keys. */
const STEP = 55
/** Wheel travel that counts as a deliberate scroll. */
const WHEEL_PX = 24
/** One scroll moves one project; further input waits this long. */
const STEP_MS = 500
/** A pause this long between wheel events suggests a new scroll; three times as long always does. */
const GESTURE_MS = 150
/** Drag or swipe distance, in cards, that moves on rather than springing back. */
const COMMIT = 0.15
/** Drum radius at full curl, in card pitches. */
const RADIUS = 0.72
/** Inactivity before the wheel snaps to the nearest card. */
const SNAP_MS = 120
/** The caption waits until the wheel is slower than this, in cards per second. */
const CAPTION_SPEED = 3

const PHYSICS = { stiffness: 180, damping: 22, mass: 0.65 }

/** `pitch` is the distance between card centres: large enough that neighbours only show a sliver. */
type Size = { width: number; height: number; pitch: number }

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * Project roller. Cards lie flat while one is centred and wrap around a drum
 * while the wheel turns. Motion lives entirely in motion values: input sets
 * `target`, `position` springs after it, and every slice derives its transform
 * and opacity from `position`, so turning the wheel does not re-render cards.
 *
 * The stage is sticky inside a tall track. Page scroll is kept in step with the
 * wheel, which lets the page carry on naturally at the first and last card.
 */
export function ProjectWheel({
  projects,
  heading,
  initial = 0,
  returning = null,
  onActive,
}: {
  projects: Project[]
  heading: React.ReactNode
  /** The project to start on, so switching views keeps the visitor's place. */
  initial?: number
  /** Set when the visitor is coming back from this project's page. */
  returning?: number | null
  onActive?: (index: number) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  /** Where input wants the wheel to be, in cards. */
  const aim = useRef(initial)
  /** The last page offset this component set itself. */
  const syncedY = useRef(-1)
  const drag = useRef<{ y: number; from: number; at: number } | null>(null)
  const suppressClick = useRef(false)
  const [size, setSize] = useState<Size>({ width: 0, height: 0, pitch: 1 })
  const covers = useCovers(projects)
  const reduce = useReducedMotion()
  const router = useRouter()
  /** The project whose page is opening. Its card is drawn flat for a moment, so it can grow into the page. */
  const [opening, setOpening] = useState<Project | null>(null)
  const back = useRef(returning)
  const last = projects.length - 1
  const { pitch } = size

  const target = useMotionValue(initial)
  const position = useSpring(target, PHYSICS)
  const curlTarget = useMotionValue(0)
  const curl = useSpring(curlTarget, PHYSICS)
  // One highlight frame over the centre slot, instead of restyling cards as they pass.
  const highlight = useTransform([position, curl], ([at, bend]: number[]) =>
    clamp(1 - 3 * Math.max(Math.sin(Math.PI * at) ** 2, bend), 0, 1),
  )

  useMotionValueEvent(position, 'change', (at) => {
    setOpening(null)
    const speed = Math.abs(position.getVelocity())
    curlTarget.set(reduce ? 0 : clamp(Math.max(Math.sin(Math.PI * at) ** 2, speed < 0.05 ? 0 : speed / 2.5), 0, 1))
  })

  const metrics = useCallback(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return null
    const length = Math.max(1, track.offsetHeight - stage.offsetHeight)
    const offset = -track.getBoundingClientRect().top
    return { step: length / Math.max(1, last), offset, pinned: offset >= -1 && offset <= length + 1 }
  }, [last])

  const setAim = useCallback(
    (value: number) => {
      aim.current = clamp(value, 0, last)
      if (reduce) position.jump(Math.round(aim.current))
      else target.set(aim.current)
    },
    [last, position, reduce, target],
  )

  /** Turns the wheel, moving the page underneath the pinned stage to match. */
  const moveTo = useCallback(
    (value: number) => {
      setAim(value)
      const m = metrics()
      if (!m?.pinned) return
      const top = window.scrollY + aim.current * m.step - m.offset
      window.scrollTo({ top, behavior: 'instant' })
      syncedY.current = window.scrollY
    },
    [metrics, setAim],
  )

  const goTo = useCallback(
    (index: number) => {
      const m = metrics()
      if (!m) return
      if (m.pinned) moveTo(index)
      // Not on screen in full yet: bring the stage in, and the wheel follows.
      else window.scrollTo({ top: window.scrollY + clamp(index, 0, last) * m.step - m.offset, behavior: reduce ? 'instant' : 'smooth' })
    },
    [last, metrics, moveTo, reduce],
  )

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let idle: ReturnType<typeof setTimeout>
    let touching = false

    const snap = () => {
      if (drag.current || touching) return
      hold = null
      moveTo(back.current ?? Math.round(aim.current))
    }
    const snapSoon = () => {
      clearTimeout(idle)
      idle = setTimeout(snap, SNAP_MS)
    }

    // Arriving from above or below always lands on the nearest end, however fast the page was moving.
    let hold: number | null = null
    let wasPinned = metrics()?.pinned ?? false

    const onScroll = () => {
      if (Math.abs(window.scrollY - syncedY.current) < 1) return
      syncedY.current = -1
      const m = metrics()
      if (!m) return
      if (!m.pinned || back.current !== null) hold = null
      else if (!wasPinned) hold = m.offset / m.step < last / 2 ? 0 : last
      wasPinned = m.pinned
      // The browser is still restoring the page's scroll position, so ignore where it has got to.
      setAim(back.current ?? hold ?? m.offset / m.step)
      snapSoon()
    }

    // Wheels and trackpads: one scroll, one project. Trackpads keep sending events after the
    // fingers lift, so those are swallowed until a new scroll starts.
    const wheel = { at: -Infinity, size: 0, speed: 0, travel: 0, steppedAt: -Infinity, spent: false, leaving: false }

    const onWheel = (event: WheelEvent) => {
      // Leave pinch-zoom alone, and uncancelable events reach us through onScroll.
      // An open dialog locks the page and scrolls by itself.
      if (event.ctrlKey || !event.cancelable || document.body.style.overflow === 'hidden') return
      // When the input happened, not when a busy page got round to it.
      const now = event.timeStamp
      const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      const delta = raw * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1)
      const magnitude = Math.abs(delta)
      const rested = now - wheel.steppedAt > STEP_MS
      const gap = now - wheel.at
      const speed = magnitude / Math.max(gap, 16)
      const fresh =
        gap > GESTURE_MS * 3 ||
        // A second flick speeds up. Both must rise, because a busy browser merges events into larger ones.
        (rested && magnitude > wheel.size * 1.3 + 4 && speed > wheel.speed * 1.3) ||
        // A turning mouse wheel repeats the same notch.
        (rested && magnitude === wheel.size && magnitude >= (gap > GESTURE_MS ? WHEEL_PX : 80))
      wheel.speed = speed
      wheel.at = now
      wheel.size = magnitude
      if (fresh && rested) {
        wheel.travel = 0
        wheel.spent = false
        wheel.leaving = false
      }

      if (!metrics()?.pinned) {
        // This scroll is bringing the wheel into view, so it should not also turn it.
        wheel.spent = true
        wheel.leaving = false
        wheel.steppedAt = now
        return
      }
      if (wheel.leaving) return
      const next = Math.round(aim.current) + Math.sign(delta)
      // Past the first or last card, hand the scroll back to the page.
      if (!wheel.spent && rested && (next < 0 || next > last)) {
        wheel.leaving = true
        return
      }
      event.preventDefault()
      if (wheel.spent || !rested) return
      wheel.travel += delta
      if (Math.abs(wheel.travel) < WHEEL_PX) return
      wheel.spent = true
      wheel.steppedAt = now
      hold = null
      moveTo(next)
    }

    /** Follows a drag or swipe, never further than the next card. */
    const follow = (d: { y: number; from: number }, y: number) => moveTo(d.from + clamp((d.y - y) / pitch, -1, 1))
    const release = (d: { y: number; from: number; at: number }) => {
      const moved = aim.current - d.from
      const flick = Math.abs(moved) / Math.max(1, performance.now() - d.at) > 0.0004
      moveTo(d.from + (Math.abs(moved) > COMMIT || (flick && Math.abs(moved) > 0.04) ? Math.sign(moved) : 0))
    }

    const onPointerMove = (event: PointerEvent) => {
      const d = drag.current
      if (!d) return
      if (Math.abs(event.clientY - d.y) > 5) suppressClick.current = true
      if (suppressClick.current) follow(d, event.clientY)
    }
    const onPointerUp = () => {
      const d = drag.current
      drag.current = null
      if (d && suppressClick.current) release(d)
    }

    // Touch: `ours` is null until the first movement shows whether this swipe turns the wheel or scrolls the page.
    let swipe: { x: number; y: number; from: number; at: number; ours: boolean | null } | null = null
    // Browsers only wait for a swipe handler that exists before the touch starts. Without this one
    // they scroll the page themselves, and a hard flick skips projects.
    const claimTouches = () => {}
    let held: EventTarget | null = null
    const letGo = () => {
      held?.removeEventListener('touchmove', onTouchMove as EventListener)
      held?.removeEventListener('touchend', onTouchEnd as EventListener)
      held?.removeEventListener('touchcancel', onTouchEnd as EventListener)
      held = null
    }
    const onTouchStart = (event: TouchEvent) => {
      touching = true
      // A card's link can be removed mid-swipe, and a removed element's touch events never reach its
      // parents, so listen on the element itself.
      letGo()
      held = event.target
      held?.addEventListener('touchmove', onTouchMove as EventListener, { passive: false })
      held?.addEventListener('touchend', onTouchEnd as EventListener, { passive: true })
      held?.addEventListener('touchcancel', onTouchEnd as EventListener, { passive: true })
      const touch = event.touches[0]
      swipe =
        event.touches.length === 1 && metrics()?.pinned
          ? { x: touch.clientX, y: touch.clientY, from: Math.round(aim.current), at: performance.now(), ours: null }
          : null
    }
    const onTouchMove = (event: TouchEvent) => {
      if (!swipe) return
      const { clientX, clientY } = event.touches[0]
      const dy = swipe.y - clientY
      if (swipe.ours === null) {
        const next = swipe.from + Math.sign(dy)
        swipe.ours = event.cancelable && event.touches.length === 1 && Math.abs(dy) > Math.abs(swipe.x - clientX) && next >= 0 && next <= last
        hold = null
      }
      if (!swipe.ours) return
      if (event.cancelable) event.preventDefault()
      suppressClick.current = true
      follow(swipe, clientY)
    }
    const onTouchEnd = (event: TouchEvent) => {
      touching = event.touches.length > 0
      if (!touching) letGo()
      if (swipe?.ours) release(swipe)
      swipe = null
      snapSoon()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      // Only when nothing else is using the key, such as a button or an open dialog.
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      if (target !== document.body && target.getAttribute('role') !== 'region') return
      const forward = event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)
      const back = event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey)
      if ((!forward && !back) || !metrics()?.pinned) return
      const next = Math.round(aim.current) + (forward ? 1 : -1)
      // At either end, let the key scroll the page onwards.
      if (next < 0 || next > last) return
      event.preventDefault()
      hold = null
      moveTo(next)
    }

    // Any input ends the return. So does time, with room for slow devices to finish loading the page.
    const arrived = () => {
      back.current = null
    }
    const settled = setTimeout(arrived, 2500)
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    inputs.forEach((type) => window.addEventListener(type, arrived, { capture: true, passive: true }))

    onScroll()
    // On the window, so a scroll that starts above the wheel is recognised when it arrives.
    window.addEventListener('wheel', onWheel, { passive: false })
    stage.addEventListener('touchstart', onTouchStart, { passive: true })
    stage.addEventListener('touchmove', claimTouches, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      clearTimeout(idle)
      clearTimeout(settled)
      inputs.forEach((type) => window.removeEventListener(type, arrived, { capture: true }))
      window.removeEventListener('wheel', onWheel)
      stage.removeEventListener('touchstart', onTouchStart)
      stage.removeEventListener('touchmove', claimTouches)
      letGo()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [last, metrics, moveTo, pitch, setAim])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const sliver = Math.round(height * (window.matchMedia('(min-width: 48em)').matches ? SLIVER : PHONE_SLIVER))
      const gap = clamp(height * 0.04, 8, 28)
      // Whole-pixel slices, so no seams show when a card lies flat.
      const room = height - 2 * (sliver + gap)
      const cardHeight = Math.floor(Math.min(width / 1.6, room) / SLICES) * SLICES
      // Fill the column when it is the limit, so cards line up with the heading.
      const cardWidth = width / 1.6 <= room ? Math.floor(width) : cardHeight * 1.6
      const peek = clamp((height - cardHeight) / 2 - MAX_GAP, sliver, Math.max(sliver, cardHeight * PEEK))
      setSize({ width: cardWidth, height: cardHeight, pitch: Math.round((height + cardHeight) / 2 - peek) })
      // The track is sized in svh, so keep the page on the same card.
      moveTo(Math.round(aim.current))
    })
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [moveTo])

  // Drawn before the page changes, so the browser has a flat picture to start from.
  const onOpen = useCallback((project: Project) => flushSync(() => setOpening(project)), [])

  const onCardClick = useCallback(
    (index: number) => {
      if (suppressClick.current) return
      if (index !== Math.round(position.get())) goTo(index)
      else {
        onOpen(projects[index])
        router.push(projectPath(projects[index].id))
      }
    },
    [goTo, onOpen, position, projects, router],
  )

  return (
    <div ref={trackRef} style={{ height: `calc(100svh + ${last * STEP}svh)` }}>
      <div ref={stageRef} className="sticky top-0 flex h-svh flex-col pt-24 max-md:pt-[5.25rem]">
        {heading}

        <div
          role="region"
          style={{ '--card-height': `${size.height}px`, '--card-width': `${size.width}px` } as React.CSSProperties}
          aria-label="Project wheel"
          tabIndex={0}
          className="flex min-h-0 flex-1 flex-col gap-4 rounded-2xl md:flex-row md:items-stretch md:gap-10"
        >
          <div
            ref={viewportRef}
            aria-hidden="true"
            onPointerDown={(event) => {
              suppressClick.current = false
              if (event.pointerType !== 'mouse' || event.button !== 0 || !metrics()?.pinned) return
              drag.current = { y: event.clientY, from: Math.round(aim.current), at: performance.now() }
            }}
            // On phones the tile gets the full width, less whatever height --text (the words and buttons) needs.
            className="relative isolate min-h-0 flex-[0_0_min(calc((100vw-2.5rem)*0.83),calc(100%-1rem-var(--text)))] [--text:17.5rem] [@media(max-height:43.75em)]:[--text:16rem] max-[22.75em]:[--text:19rem] cursor-pointer overflow-hidden select-none active:cursor-grabbing md:flex-[0_0_60%] lg:flex-[0_0_min(calc(100%-clamp(21.5rem,28vw,29.5rem)),max(calc((100svh-10.75rem)*1.216),calc((100svh-10.75rem)*1.344-5.6rem)))] [@media(max-height:30em)]:md:flex-[0_0_50%]"
          >
            <div className="absolute inset-0 [perspective:1400px]" style={{ visibility: size.width ? 'visible' : 'hidden' }}>
              <div className="absolute top-[round(50%,1px)] left-1/2 lg:left-[calc(var(--card-width)/2)] [transform-style:preserve-3d]">
                {projects.map((project, i) => (
                  <WheelCard
                    key={project.id}
                    project={project}
                    index={i}
                    image={covers[project.id]}
                    size={size}
                    position={position}
                    curl={curl}
                    onSelect={onCardClick}
                  />
                ))}
              </div>
            </div>
            <motion.div
              className="pointer-events-none absolute top-[round(50%,1px)] left-1/2 lg:left-[calc(var(--card-width)/2)] z-10 rounded-2xl border border-signal/50 will-change-[opacity]"
              style={{ width: size.width, height: size.height, marginLeft: -size.width / 2, marginTop: -size.height / 2, opacity: highlight }}
            />
            {opening && (
              <div
                className="absolute top-[round(50%,1px)] left-1/2 z-10 overflow-hidden rounded-2xl lg:left-[calc(var(--card-width)/2)]"
                style={{ width: size.width, height: size.height, marginLeft: -size.width / 2, marginTop: -size.height / 2 }}
              >
                <ProjectCover project={opening} image={covers[opening.id]} morph />
              </div>
            )}
            {/* Painted fades: a mask here would be re-applied to the whole wheel every frame. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[8%] bg-linear-to-b from-background to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[8%] bg-linear-to-t from-background to-transparent" />
          </div>

          <WheelPanel projects={projects} position={position} reduce={reduce} initial={initial} onSelect={goTo} onActive={onActive} onOpen={onOpen} />
        </div>
      </div>
    </div>
  )
}

type WheelCardProps = {
  project: Project
  index: number
  image?: string
  size: Size
  position: MotionValue<number>
  curl: MotionValue<number>
  onSelect: (index: number) => void
}

const WheelCard = memo(function WheelCard({ project, index, image, size, position, curl, onSelect }: WheelCardProps) {
  return (
    <div onClick={() => onSelect(index)} className="[transform-style:preserve-3d]">
      {Array.from({ length: SLICES }, (_, j) => (
        <WheelSlice key={j} card={index} slice={j} size={size} position={position} curl={curl}>
          <ProjectCover project={project} image={image} />
        </WheelSlice>
      ))}
    </div>
  )
})

type WheelSliceProps = Pick<WheelCardProps, 'size' | 'position' | 'curl'> & {
  card: number
  slice: number
  children: React.ReactNode
}

/** One strip of a card, placed by arc length along a drum (a flat strip when curl is 0). */
function WheelSlice({ card, slice, size, position, curl, children }: WheelSliceProps) {
  const height = size.height / SLICES
  const { pitch } = size
  const inputs = [position, curl]

  const place = (at: number, bend: number) => {
    const arc = (card - at) * pitch + (slice + 0.5) * height - size.height / 2
    const curvature = bend / (RADIUS * pitch)
    return { arc, curvature, angle: curvature * arc, shown: Math.abs(card - at) < 2.6 && Math.abs(curvature * arc) < Math.PI }
  }

  const transform = useTransform(inputs, ([at, bend]: number[]) => {
    const { arc, curvature, angle, shown } = place(at, bend)
    // A constant while hidden, so off-screen strips cost no style writes.
    if (!shown) return 'translate3d(0, 0, 0)'
    const y = curvature > 1e-6 ? Math.sin(angle) / curvature : arc
    const z = curvature > 1e-6 ? (Math.cos(angle) - 1) / curvature : 0
    return `translate3d(0, ${y - height / 2}px, ${z}px) rotateX(${-angle}rad)`
  })
  const opacity = useTransform(inputs, ([at, bend]: number[]) => {
    const { angle, shown } = place(at, bend)
    return shown ? 0.2 + 0.8 * clamp((Math.cos(angle) + 0.25) / 0.85, 0, 1) : 0
  })
  // Painted over the card, because see-through slices would show their seams.
  const shade = useTransform(position, (at) => SHADE * clamp(Math.abs(card - at), 0, 1))
  const visibility = useTransform(inputs, ([at, bend]: number[]) => (place(at, bend).shown ? 'visible' : 'hidden'))

  return (
    <motion.div
      className="absolute top-0 overflow-hidden will-change-transform"
      // The extra pixel overlaps the next slice and hides the seam.
      style={{ width: size.width, left: -size.width / 2, height: height + (slice < SLICES - 1 ? 1 : 0), transform, opacity, visibility }}
    >
      <div
        className="absolute inset-x-0 overflow-hidden rounded-2xl border border-border bg-card"
        style={{ height: size.height, top: -slice * height }}
      >
        {children}
        <motion.div className="absolute inset-0 bg-background" style={{ opacity: shade }} />
      </div>
    </motion.div>
  )
}

/** Caption and index. The only part that re-renders, once the wheel slows near a new card. */
function WheelPanel({
  projects,
  position,
  reduce,
  initial,
  onSelect,
  onActive,
  onOpen,
}: {
  projects: Project[]
  position: MotionValue<number>
  reduce: boolean
  initial: number
  onSelect: (index: number) => void
  onActive?: (index: number) => void
  onOpen: (project: Project) => void
}) {
  const [active, setActive] = useState(initial)
  useMotionValueEvent(position, 'change', (at) => {
    if (reduce || Math.abs(position.getVelocity()) < CAPTION_SPEED) setActive(clamp(Math.round(at), 0, projects.length - 1))
  })
  useEffect(() => onActive?.(active), [active, onActive])
  const project = projects[active]
  const last = projects.length - 1

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 md:gap-4 md:h-[max(var(--card-height),27rem)] md:max-h-full md:self-center">
      <p aria-live="polite" className="sr-only">
        {`${project.title}, project ${active + 1} of ${projects.length}`}
      </p>
      {/* Balances the pager, so the text sits level with the middle of the card. */}
      <div aria-hidden="true" className="hidden h-11 shrink-0 md:block [@media(max-height:30em)]:hidden" />
      <div className="flex min-h-0 flex-1 flex-col md:justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={project.id}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex max-w-[30rem] flex-col gap-4"
          >
            <h3 className="tracking-display text-2xl font-medium text-balance text-foreground md:text-3xl [@media(max-height:30em)]:sr-only">{project.title}</h3>
            <p className="text-base leading-relaxed text-pretty text-muted-foreground max-md:text-sm [@media(max-height:30em)]:text-sm">{project.tagline ?? project.description}</p>
            {/* On short screens the note is left to Details, so the pager stays in view. */}
            <ProjectActions project={project} onOpen={() => onOpen(project)} noteClassName="[@media(max-height:43.75em)]:max-md:hidden [@media(max-height:30em)]:hidden" />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 items-center gap-1 pb-3 text-sm text-muted-foreground md:pb-0">
        <button type="button" onClick={() => onSelect(active - 1)} disabled={active === 0} aria-label="Previous project" className={pagerButton}>
          <ChevronUp className="size-5" aria-hidden="true" />
        </button>
        <span className="min-w-12 text-center tabular-nums" aria-hidden="true">
          {active + 1} of {projects.length}
        </span>
        <button type="button" onClick={() => onSelect(active + 1)} disabled={active === last} aria-label="Next project" className={pagerButton}>
          <ChevronDown className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

const pagerButton =
  'flex size-11 items-center justify-center rounded-full border border-input text-foreground transition-colors hover:bg-secondary disabled:opacity-35'

/** First screenshot per project, included only once the file has actually loaded. */
function useCovers(projects: Project[]) {
  const [covers, setCovers] = useState<Record<string, string>>({})
  useEffect(() => {
    let live = true
    for (const { id, screenshots } of projects) {
      const src = screenshots?.[0]?.preview
      if (!src) continue
      const image = new Image()
      image.onload = () => live && setCovers((prev) => ({ ...prev, [id]: src }))
      image.sizes = coverSizes
      image.srcset = previewSrcSet(src)
      image.src = src
    }
    return () => {
      live = false
    }
  }, [projects])
  return covers
}
