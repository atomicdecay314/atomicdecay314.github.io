'use client'

import { motion } from 'framer-motion'
import { Menu, Search } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { profile, sections } from '@/lib/site'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { ResumeLink } from './resume-link'
import { useUI } from './ui-provider'

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null)
  // The last section can be too short to reach the line, so the end of the page counts as being in it.
  const [atEnd, setAtEnd] = useState(false)

  useEffect(() => {
    const nodes = ['top', ...sections.map((s) => s.id)].map((id) => document.getElementById(id)).filter((n): n is HTMLElement => Boolean(n))
    // A thin line across the viewport; whichever section is on it is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((e) => e.isIntersecting)
        if (current) setActive(current.target.id)
      },
      { rootMargin: '-40% 0px -59% 0px' },
    )
    nodes.forEach((n) => observer.observe(n))
    const end = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting), { threshold: 0.9 })
    const footer = document.querySelector('body footer')
    if (footer) end.observe(footer)
    return () => {
      observer.disconnect()
      end.disconnect()
    }
  }, [])

  return atEnd ? sections[sections.length - 1].id : active
}

/** Jumps within the home page, or leads back to it from anywhere else. */
function SectionLink({ home, id, ...props }: { home?: boolean; id: string } & Omit<React.ComponentProps<'a'>, 'href' | 'id'>) {
  return home ? <a href={`#${id}`} {...props} /> : <Link href={id === 'top' ? '/' : `/#${id}`} {...props} />
}

export function SiteNav({ home }: { home?: boolean }) {
  const { openPalette } = useUI()
  const section = useActiveSection()
  // Everywhere but the home page is a project page or an unknown address.
  const active = home ? section : 'projects'
  const [hovered, setHovered] = useState<string | null>(null)
  const highlighted = hovered ?? active

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 md:top-4">
      <nav aria-label="Primary" className="glass pointer-events-auto relative flex w-full max-w-3xl items-center justify-between gap-3 rounded-full p-1.5 pl-5">
        <SectionLink home={home} id="top" className="flex min-h-11 items-center leading-tight font-medium tracking-tight text-foreground md:min-h-9">
          {profile.name}
        </SectionLink>

        <div className="hidden items-center gap-1 md:flex">
          <ul className="flex items-center" onMouseLeave={() => setHovered(null)}>
            {sections.map((s) => {
              const isOn = highlighted === s.id
              return (
                <li key={s.id} className="relative">
                  <SectionLink
                    home={home}
                    id={s.id}
                    aria-current={active === s.id ? 'true' : undefined}
                    onMouseEnter={() => setHovered(s.id)}
                    onFocus={() => setHovered(s.id)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      'relative flex min-h-9 items-center rounded-full px-3.5 text-sm transition-colors duration-200',
                      isOn ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {isOn && (
                      <motion.span layoutId="nav-pill" transition={spring} aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-foreground/10" />
                    )}
                    {s.label}
                  </SectionLink>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search"
            aria-keyshortcuts="Meta+K Control+K"
            title="Search (Ctrl or ⌘ + K)"
            className="no-js:hidden flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        </div>

        <PhoneMenu home={home} />
      </nav>
    </header>
  )
}

/** A native disclosure, so it opens without JavaScript too. */
function PhoneMenu({ home }: { home?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const close = () => {
      if (ref.current) ref.current.open = false
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !ref.current?.open) return
      close()
      ref.current.querySelector('summary')?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const item = 'flex min-h-12 items-center rounded-xl px-4 text-base text-foreground active:bg-foreground/10'

  return (
    <details ref={ref} className="md:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full bg-foreground/10 px-4 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
        <Menu className="size-4" aria-hidden="true" />
        <span className="max-[18em]:sr-only">Menu</span>
      </summary>
      <ul
        className="absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-2xl border border-input bg-popover p-2 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.8)]"
        onClick={() => {
          if (ref.current) ref.current.open = false
        }}
      >
        {sections.map((s) => (
          <li key={s.id}>
            <SectionLink home={home} id={s.id} className={item}>
              {s.label}
            </SectionLink>
          </li>
        ))}
        <li>
          <ResumeLink className={item}>Resume</ResumeLink>
        </li>
      </ul>
    </details>
  )
}
