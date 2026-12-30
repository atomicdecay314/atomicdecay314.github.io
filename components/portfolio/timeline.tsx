'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import { timeline } from '@/lib/site'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { container } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { SectionHeading } from './section-heading'


type Entry = (typeof timeline)[number]

// The ink tip sits on this viewport line; nodes light when they cross the same line,
// so the drawn path and the lit milestones always agree.
const INK_LINE = '80%'
const INK_MARGIN = '0px 0px -20% 0px'

export function Timeline() {
  const listRef = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: [`start ${INK_LINE}`, `end ${INK_LINE}`],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 32, restDelta: 0.001 })
  const riderTop = useTransform(progress, (p) => `${p * 100}%`)
  const riderOpacity = useTransform(progress, [0, 0.02, 0.98, 1], [0, 1, 1, 0])

  const [reachedFlags, setReachedFlags] = useState<boolean[]>(() => timeline.map(() => false))
  const markReached = useCallback((index: number) => {
    setReachedFlags((prev) => (prev[index] ? prev : prev.map((v, i) => (i === index ? true : v))))
  }, [])
  const flags = reduce ? timeline.map(() => true) : reachedFlags

  return (
    <section aria-labelledby="experience-title" id="experience" className={cn(container, 'py-20 md:py-28')}>
      <SectionHeading id="experience-title" title="Experience and education" className="mb-10 md:mb-14" />

      <ol ref={listRef} className="relative flex flex-col gap-14 border-l border-dashed border-border/60 pl-8 ml-2">
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 -left-px w-0.5 origin-top rounded-full bg-signal"
          style={{ scaleY: reduce ? 1 : progress }}
        />
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -left-px z-10 flex size-0 items-center justify-center"
            style={{ top: riderTop, opacity: riderOpacity }}
          >
            <span className="absolute size-5 rounded-full bg-signal/25" />
            <span className="absolute size-2 rounded-full bg-foreground" />
          </motion.span>
        )}

        {timeline.map((entry, i) => (
          <TimelineItem key={entry.id} entry={entry} index={i} lit={flags[i]} onReach={markReached} />
        ))}
      </ol>
    </section>
  )
}

function TimelineItem({
  entry,
  index,
  lit,
  onReach,
}: {
  entry: Entry
  index: number
  lit: boolean
  onReach: (index: number) => void
}) {
  const ref = useRef<HTMLLIElement>(null)
  const crossed = useInView(ref, { margin: INK_MARGIN })
  useEffect(() => {
    if (crossed) onReach(index)
  }, [crossed, index, onReach])

  return (
    <li ref={ref} className="relative">
      <span
        aria-hidden="true"
        className={
          lit
            ? 'absolute top-1 -left-[41px] flex size-[18px] items-center justify-center rounded-full border border-signal/70 bg-background transition-colors duration-500'
            : 'absolute top-1 -left-[41px] flex size-[18px] items-center justify-center rounded-full border border-border bg-background transition-colors duration-500'
        }
      >
        <span
          className={
            lit
              ? 'size-1.5 rounded-full bg-signal transition-colors duration-500'
              : 'size-1.5 rounded-full bg-muted-foreground/50 transition-colors duration-500'
          }
        />
      </span>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
          <h3 className="text-xl font-medium text-balance text-foreground">{entry.title}</h3>
          <p className={lit ? 'shrink-0 text-sm tabular-nums text-signal transition-colors duration-500' : 'shrink-0 text-sm tabular-nums text-muted-foreground transition-colors duration-500'}>
            {entry.date}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {entry.org}, {entry.meta}
        </p>

        <ul className="flex max-w-[56ch] list-disc max-[18em]:hyphens-auto max-[18em]:break-words flex-col gap-2 pl-4 text-base leading-relaxed text-pretty text-muted-foreground marker:text-muted-foreground/50">
          {entry.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </li>
  )
}
