'use client'

import { ArrowUpRight, Layers } from 'lucide-react'
import Link from 'next/link'
import { projectPath, type Project } from '@/lib/site'
import { button } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { GithubIcon } from './brand-icons'

const small = 'px-3.5'

export function ProjectTags({ project, limit }: { project: Project; limit?: number }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground" aria-label="Built with">
      {project.tags.slice(0, limit).map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
}

/** Demo and code, with a plain note where one is missing, private or slow. */
export function ProjectLinks({
  project,
  children,
  noteClassName,
  buttonClassName = button.secondary,
}: {
  project: Project
  children?: React.ReactNode
  noteClassName?: string
  buttonClassName?: string
}) {
  return (
    <div className="flex flex-col gap-3">
      {(children || project.live || project.github) && (
        <div className="flex flex-wrap gap-2">
          {children}
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} live demo`} className={cn(buttonClassName, small)}>
              <ArrowUpRight className="size-4" aria-hidden="true" />
              Live demo
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`} className={cn(buttonClassName, small)}>
              <GithubIcon className="size-4" />
              GitHub
            </a>
          )}
        </div>
      )}
      {project.access && <p className={cn('max-w-[60ch] text-sm leading-relaxed text-muted-foreground', noteClassName)}>{project.access}</p>}
    </div>
  )
}

type ProjectActionsProps = {
  project: Project
  noteClassName?: string
  /** Runs just before the project's page opens in this tab. */
  onOpen?: () => void
}

export function ProjectActions({ project, noteClassName, onOpen }: ProjectActionsProps) {
  return (
    <ProjectLinks project={project} noteClassName={noteClassName}>
      <Link
        href={projectPath(project.id)}
        onClick={(event) => {
          if (!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) onOpen?.()
        }}
        aria-label={`${project.title} details`}
        className={cn(button.primary, small)}
      >
        <Layers className="size-4" aria-hidden="true" />
        Details
      </Link>
    </ProjectLinks>
  )
}
