'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Holds a diagram's animation at its first frame until it is on screen, then plays it once.
 * Without JavaScript or under reduced motion the finished drawing shows straight away (see globals.css).
 */
export function DiagramFrame({ caption, children }: { caption: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setPlaying(true)
        observer.disconnect()
      },
      { rootMargin: '0px 0px -30% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <figure ref={ref} data-diagram={playing ? 'playing' : 'waiting'}>
      <div aria-hidden="true" data-solid className="overflow-hidden rounded-2xl border border-border bg-card">
        {children}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">{caption}</figcaption>
    </figure>
  )
}
