import type { MetadataRoute } from 'next'
import { orderedProjects, projectPath, siteUrl } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...orderedProjects.map(({ id }) => `${projectPath(id)}/`)].map((path) => ({ url: new URL(path, siteUrl).href }))
}
