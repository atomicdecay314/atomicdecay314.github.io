import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/portfolio/page-shell'
import { ProjectPage } from '@/components/portfolio/project-page'
import { profile, projectPath, projects } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }))
}

async function find(params: Props['params']) {
  const { id } = await params
  return projects.find((p) => p.id === id)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await find(params)
  if (!project) return {}
  const title = `${project.title} | ${profile.name}`
  const description = project.tagline ?? project.description
  const shot = project.screenshots?.[0]
  const images = [shot ? { url: shot.src, width: shot.width, height: shot.height, alt: shot.alt } : '/opengraph-image.png']
  return {
    title,
    description,
    alternates: { canonical: projectPath(project.id) },
    openGraph: { type: 'article', siteName: profile.name, title, description, url: projectPath(project.id), images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export default async function Page({ params }: Props) {
  const project = await find(params)
  if (!project) notFound()
  return (
    <PageShell>
      <ProjectPage project={project} />
    </PageShell>
  )
}
