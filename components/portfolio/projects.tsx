'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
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

export function Projects() {
  const [view, setView] = useState<View>(rememberedView)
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
    if (returning === null || rememberedView() !== 'grid') return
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

  function changeView(next: View) {
    if (next === view) return
    const index = active.current
    setView(next)
    rememberView(next)
    // The two layouts differ greatly in height, so go back to the project that was showing.
    // Two frames, because the wheel re-centres itself once it has been measured.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const section = document.getElementById('projects')
        if (!section) return
        const top = section.getBoundingClientRect().top + window.scrollY
        const step = (section.offsetHeight - window.innerHeight) / (ordered.length - 1)
        window.scrollTo({ top: next === 'wheel' ? top + index * step : top - 24, behavior: 'instant' })
      }),
    )
  }

  const heading = (
    <div className="mb-6 flex items-center justify-between gap-4 md:mb-8">
      <SectionHeading id="projects-title" title="Projects" />
      <ViewSwitch view={view} onChange={changeView} />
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
          <span className="max-[340px]:sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}
