import data from './data.json'
import type { Project } from './site'

type DataProject = {
  id: string
  title: string
  category: string
  year: number | null
  status: string | null
  tagline: string
  description: string
  problem: string
  role: string | null
  internship: { company: string; position: string; period: string } | null
  features: string[]
  howItWorks: string[]
  techStack: string[]
  stats: { value: string; label: string }[]
  links: { live: string | null; github: string | null }
  access: string | null
  screenshots: { src: string; alt: string; caption: string; width: number; height: number }[]
  note: string | null
}

function toProject(p: DataProject): Project {
  const sections = [
    { heading: 'Why it exists', points: [p.problem] },
    { heading: 'What it does', points: p.features },
    { heading: 'In numbers', points: p.stats.map((s) => `${s.value} ${s.label}`) },
  ]

  return {
    id: p.id,
    title: p.title,
    description: p.tagline,
    tags: p.techStack,
    github: p.links.github ?? undefined,
    live: p.links.live ?? undefined,
    access: p.access ?? undefined,
    // public/projects holds a smaller .webp beside each full-size .png.
    screenshots: p.screenshots.map((shot) => ({ ...shot, preview: shot.src.replace(/\.png$/, '.webp') })),
    // The internship apps lead; see PRODUCT.md.
    flagship: Boolean(p.internship),
    study: {
      summary: p.description,
      steps: p.howItWorks,
      sections: sections.filter((s) => s.points.length > 0),
      role: p.internship ?? undefined,
      context: p.role ?? undefined,
      note: p.note ?? undefined,
    },
  }
}

export const dataProjects: Project[] = (data.projects as DataProject[]).map(toProject)
