'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { GalleryVertical, LayoutGrid } from 'lucide-react'
import Link from 'next/link'
import { orderedProjects as ordered, projectPath, type Project } from '@/lib/site'
import { spring } from '@/lib/motion'
import { previewSrcSet } from '@/lib/previews'
import { forgetProject, rememberedIndex, rememberedView, rememberView } from '@/lib/project-return'
import { cn } from '@/lib/utils'
import { container } from '@/lib/styles'
import { ProjectActions } from './project-actions'
import { coverBackdrop } from './project-cover'
import { ProjectWheel } from './project-wheel'
import { SectionHeading } from './section-heading'

const views = [
  { id: 'wheel', label: 'Wheel', icon: GalleryVertical },
  { id: 'grid', label: 'Grid', icon: LayoutGrid },
] as const

type View = (typeof views)[number]['id']

/** Room for the wheel, a project's text and its buttons on one screen. In em, so it follows the
    visitor's own text size as well as the screen; without that room, everyone gets the grid. */
const wheelFits = '(min-width: 48em) and (min-height: 20em), (min-width: 18em) and (min-height: 34em)'

function subscribeToFit(onChange: () => void) {
  const query = window.matchMedia(wheelFits)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const readFit = () => window.matchMedia(wheelFits).matches

/** The two layouts differ greatly in height, so after a swap go back to where the visitor was:
    a card on the wheel, the top of the grid, or one project in the grid.
    Two frames, because the wheel re-centres itself once it has been measured. */
function placeAt(place: View | 'project', index: number) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const section = document.getElementById('projects')
      if (!section) return
      if (place === 'project') {
        document.getElementById(ordered[index].id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
        return
      }
      const top = section.getBoundingClientRect().top + window.scrollY
      const step = (section.offsetHeight - window.innerHeight) / (ordered.length - 1)
      window.scrollTo({ top: place === 'wheel' ? top + index * step : top - 24, behavior: 'instant' })
    }),
  )
}

export function Projects() {
  const [chosen, setChosen] = useState<View>(rememberedView)
  const fits = useSyncExternalStore(subscribeToFit, readFit, () => true)
  const view = fits ? chosen : 'grid'
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  /** Remembered across view changes. */
  const [returning] = useState(rememberedIndex)
  const active = useRef(returning ?? 0)
  // Used once. Delayed, because React mounts twice in development.
  useEffect(() => {
    const timer = setTimeout(forgetProject, 1000)
    return () => clearTimeout(timer)
  }, [])
  // The wheel finds its own way back. The grid only needs help when the browser has not already restored the place.
  useEffect(() => {
    if (returning === null || (rememberedView() !== 'grid' && readFit())) return
    const timer = setTimeout(() => {
      const item = document.getElementById(ordered[returning].id)
      const top = item?.getBoundingClientRect().top ?? 0
      if (top < 0 || top > window.innerHeight * 0.7) item?.scrollIntoView({ block: 'center', behavior: 'instant' })
    }, 60)
    return () => clearTimeout(timer)
  }, [returning])
  const onActive = useCallback((index: number) => {
    active.current = index
  }, [])

  /** Whether the projects fill the middle of the screen, kept up to date for the effect below. */
  const reading = useRef(false)
  useEffect(() => {
    const section = document.getElementById('projects')
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => (reading.current = entry.isIntersecting), { rootMargin: '-50% 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])
  // Turning a small phone can swap the layout by itself. Stay on the same project.
  const fitted = useRef(fits)
  useLayoutEffect(() => {
    if (fitted.current === fits) return
    fitted.current = fits
    if (reading.current && chosen === 'wheel') placeAt(fits ? 'wheel' : 'project', active.current)
  }, [fits, chosen])

  function changeView(next: View) {
    if (next === view) return
    const index = active.current
    setChosen(next)
    rememberView(next)
    placeAt(next, index)
  }

  const heading = (
    <div className="mb-6 flex items-center justify-between gap-4 md:mb-8">
      <SectionHeading id="projects-title" title="Projects" />
      {fits && <ViewSwitch view={view} onChange={changeView} />}
    </div>
  )

  return (
    <section
      aria-labelledby="projects-title"
      id="projects"
      // The wheel pins to the viewport, so cancel the page's scroll padding for it.
      className={cn(container, 'max-w-[100rem]', view === 'grid' ? '-scroll-mt-14 py-16' : '-scroll-mt-20')}
    >
      {view === 'wheel' ? (
        <>
          <div className="no-js:hidden">
            <ProjectWheel projects={ordered} heading={heading} initial={active.current} returning={returning} onActive={onActive} />
          </div>
          {/* The wheel needs JavaScript. This copy is only ever shown without it. */}
          {!hydrated && (
            <div className="no-js:block hidden py-16">
              <SectionHeading title="Projects" className="mb-8" />
              <ProjectGrid />
            </div>
          )}
        </>
      ) : (
        <>
          {heading}
          <ProjectGrid />
        </>
      )}
    </section>
  )
}

/** The internship apps get screenshots and room; the rest follow as a list. */
function ProjectGrid() {
  return (
    <div>
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {ordered.filter((p) => p.flagship).map((project) => (
          <li key={project.id} id={project.id} className="flex flex-col gap-5">
            <GridCover project={project} />
            <ProjectText project={project} />
          </li>
        ))}
      </ul>
      <ul className="mt-16">
        {ordered.filter((p) => !p.flagship).map((project) => (
          <li key={project.id} id={project.id} className="border-t border-border py-8">
            <ProjectText project={project} row />
          </li>
        ))}
      </ul>
    </div>
  )
}

function GridCover({ project }: { project: Project }) {
  const shot = project.screenshots?.[0]
  if (!shot) return null

  return (
    <Link
      href={projectPath(project.id)}
      // The Details link below goes to the same place.
      tabIndex={-1}
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border p-[4.5%]"
      style={{ background: coverBackdrop(project.id) }}
    >
      <img src={shot.preview} srcSet={previewSrcSet(shot.preview, shot.width)} sizes="(max-width: 767px) 90vw, 45vw" alt="" width={shot.width} height={shot.height} loading="lazy" className="h-auto w-full rounded-xl shadow-[0_12px_32px_-8px_rgb(0_0_0/0.5)]" />
    </Link>
  )
}

function ProjectText({ project, row }: { project: Project; row?: boolean }) {
  return (
    <div className={cn('flex flex-col gap-4', row && 'md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8')}>
      <h3 className={cn('tracking-display font-medium text-balance text-foreground', row ? 'text-xl' : 'text-2xl')}>{project.title}</h3>
      <div className="flex flex-col gap-4">
        <p className="max-w-[65ch] text-base leading-relaxed text-pretty text-muted-foreground">{project.description}</p>
        <ProjectActions project={project} />
      </div>
    </div>
  )
}

function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="Project layout" className="relative isolate flex shrink-0 rounded-full border border-input p-1">
      {views.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={() => onChange(id)}
          className={cn(
            'relative flex items-center gap-1.5 min-h-11 rounded-full px-3.5 md:min-h-9 text-sm transition-colors duration-200 hover:text-foreground',
            view === id ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {view === id && (
            <motion.span
              layoutId="project-view-pill"
              transition={spring}
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-full bg-block"
            />
          )}
          <Icon className="size-3.5" aria-hidden="true" />
          <span className="max-[21.25em]:sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}
