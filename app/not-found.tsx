import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/portfolio/page-shell'
import { button, container } from '@/lib/styles'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Page not found | Akshay Chitre' }

export default function NotFound() {
  return (
    <PageShell>
      <div className={cn(container, 'flex min-h-[80svh] flex-col items-start justify-center gap-6 py-28')}>
        <h1 className="tracking-display text-4xl font-semibold text-balance text-foreground md:text-6xl">This page doesn’t exist</h1>
        <p className="max-w-[52ch] text-lg leading-relaxed text-pretty text-muted-foreground">The address may be mistyped, or the page may have moved. All the projects are on the home page.</p>
        <Link href="/#projects" className={button.primary}>
          See all projects
        </Link>
      </div>
    </PageShell>
  )
}
