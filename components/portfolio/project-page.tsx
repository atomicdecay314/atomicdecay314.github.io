import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { previewSrcSet } from '@/lib/previews'
import { orderedProjects, projectPath, type Project } from '@/lib/site'
import { button, container } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { ProjectLinks } from './project-actions'
import { CoverDrawing, CoverMorph, coverBackdrop } from './project-cover'
import { ProjectDiagram } from './project-diagram'
import { RememberProject } from './remember-project'
import { SectionHeading } from './section-heading'

type Shot = NonNullable<Project['screenshots']>[number]

/** The project's colours, darkened enough for white text. */
const tinted = (id: string) => `linear-gradient(rgb(10 10 12 / 0.62), rgb(10 10 12 / 0.45) 55%, rgb(10 10 12 / 0.1)), ${coverBackdrop(id)}`

const frame = 'overflow-hidden rounded-lg bg-card shadow-[0_24px_60px_-16px_rgb(0_0_0/0.6)] md:rounded-xl'

export function ProjectPage({ project }: { project: Project }) {
  const { study } = project
  const [first, ...others] = project.screenshots ?? []
  const following = orderedProjects[(orderedProjects.indexOf(project) + 1) % orderedProjects.length]

  return (
    <article>
      <RememberProject id={project.id} />

      <header className="px-2 pt-2 md:px-3 md:pt-3">
        <div data-solid className="rounded-3xl pt-24 pb-5 md:pt-28 md:pb-10" style={{ background: tinted(project.id) }}>
          {/* Narrower padding makes up for the panel's own margin, so this lines up with the text below. */}
          <div className={cn(container, 'px-3 md:px-5')}>
            <Link href="/#projects" className="-ml-1 inline-flex min-h-11 items-center gap-2 px-1 text-sm text-white/85 transition-colors hover:text-white">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All projects
            </Link>
            <div className="mt-3 grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
              <h1 className="tracking-display text-[clamp(2.25rem,1.5rem+3.2vw,4.25rem)] leading-[1.05] font-semibold text-balance text-white">{project.title}</h1>
              <div className="flex flex-col gap-5">
                <p className="max-w-[52ch] text-lg leading-relaxed text-pretty text-white">{project.tagline ?? project.description}</p>
                <ProjectLinks project={project} buttonClassName={cn(button.secondary, 'border-white/45 text-white hover:border-white/70 hover:bg-white/15')} noteClassName="text-white/85" />
              </div>
            </div>

            <div className="mt-8 md:mt-12">
              {first ? (
                <ScreenshotLink shot={first} eager>
                  {(img) => (
                    <CoverMorph id={project.id}>
                      <div className={frame}>{img}</div>
                    </CoverMorph>
                  )}
                </ScreenshotLink>
              ) : (
                <CoverMorph id={project.id}>
                  <div className={cn(frame, 'px-2 md:px-10')}>
                    <CoverDrawing id={project.id} className="block w-full" />
                  </div>
                </CoverMorph>
              )}
            </div>
          </div>
        </div>
        {first && <p className={cn(container, 'mt-3 text-sm text-pretty text-muted-foreground')}>{first.caption}</p>}
      </header>

      <div className={container}>
        <section aria-labelledby="overview-title" className="grid gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <h2 id="overview-title" className="sr-only">
            Overview
          </h2>
          <p className="max-w-[58ch] text-xl leading-normal text-pretty text-foreground md:text-2xl md:leading-normal">{study.summary}</p>
          <dl>
            {study.role && (
              <Fact label="Role">
                {study.role.position}, {study.role.company}, {study.role.period}
              </Fact>
            )}
            {study.context && <Fact label="How it was built">{study.context}</Fact>}
            <Fact label="Built with">{project.tags.join(', ')}</Fact>
          </dl>
        </section>

        <section aria-labelledby="how-title" className="pb-16 md:pb-24">
          <SectionHeading id="how-title" title="How it works" className="mb-8 md:mb-10" />
          <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <ProjectDiagram id={project.id} />
            <ol className="flex flex-col gap-6">
              {study.steps.map((step, i) => (
                <li key={step} className="flex gap-4 text-base leading-7 text-pretty text-foreground">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-block text-sm font-medium tabular-nums">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="pb-16 md:pb-24">
          {study.sections.map((section) => (
            <Row key={section.heading} heading={section.heading}>
              {section.points.length === 1 ? (
                <p>{section.points[0]}</p>
              ) : (
                <ul className="flex list-disc flex-col gap-2 pl-4 marker:text-muted-foreground/60">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </Row>
          ))}
        </div>

        {others.length > 0 && (
          <section aria-label="More screenshots" className="flex flex-col gap-12 pb-16 md:gap-16 md:pb-24">
            {others.map((shot) => (
              <figure key={shot.src} className={cn(shot.height > shot.width && 'mx-auto w-full max-w-3xl')}>
                <ScreenshotLink shot={shot}>{(img) => <div className="overflow-hidden rounded-lg border border-border md:rounded-xl">{img}</div>}</ScreenshotLink>
                <figcaption className="mt-3 text-sm text-pretty text-muted-foreground">{shot.caption}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {study.note && (
          <div className="pb-16 md:pb-24">
            <Row heading="Note">
              <p>{study.note}</p>
            </Row>
          </div>
        )}
      </div>

      <NextProject project={following} />
    </article>
  )
}

function Row({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-4 border-t border-border py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-10">
      <h2 className="tracking-display text-2xl font-medium text-balance text-foreground">{heading}</h2>
      <div className="max-w-[65ch] text-base leading-relaxed text-pretty text-muted-foreground">{children}</div>
    </section>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-border py-4 first:border-t-0 first:pt-0 md:first:pt-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-base leading-relaxed text-pretty text-foreground">{children}</dd>
    </div>
  )
}

function ScreenshotLink({ shot, eager, children }: { shot: Shot; eager?: boolean; children: (img: React.ReactNode) => React.ReactNode }) {
  return (
    <a href={shot.src} target="_blank" rel="noopener noreferrer" className="block rounded-lg md:rounded-xl">
      {children(
        <img
          src={shot.preview}
          srcSet={previewSrcSet(shot.preview, shot.width)}
          sizes="(max-width: 1151px) 94vw, 1088px"
          alt={`${shot.alt} (opens full size)`}
          width={shot.width}
          height={shot.height}
          loading={eager ? 'eager' : 'lazy'}
          className="block h-auto w-full"
        />,
      )}
    </a>
  )
}

function NextProject({ project }: { project: Project }) {
  const shot = project.screenshots?.[0]
  return (
    <nav aria-label="Next project" className="px-2 pb-2 md:px-3 md:pb-3">
      <Link href={projectPath(project.id)} className="group block overflow-hidden rounded-3xl" style={{ background: tinted(project.id) }}>
        <div className={cn(container, 'px-3 md:px-5 grid items-center gap-x-16 gap-y-8 pt-10 md:grid-cols-2 md:pt-14')}>
          <p className="tracking-display flex flex-col items-start gap-5 text-3xl leading-tight font-medium text-balance text-white md:pb-14 md:text-4xl">
            Next: {project.title}
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-background">
              <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </p>
          <div className="h-44 self-end md:h-64">
            <CoverMorph id={project.id}>
              <div className={frame}>
                {shot ? (
                  <img src={shot.preview} srcSet={previewSrcSet(shot.preview, shot.width)} sizes="(max-width: 767px) 90vw, 32rem" alt="" width={shot.width} height={shot.height} loading="lazy" className="block h-auto w-full" />
                ) : (
                  <CoverDrawing id={project.id} className="block w-full px-4" />
                )}
              </div>
            </CoverMorph>
          </div>
        </div>
      </Link>
    </nav>
  )
}
