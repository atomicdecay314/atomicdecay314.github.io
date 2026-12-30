import { profile } from '@/lib/site'
import { container } from '@/lib/styles'
import { cn } from '@/lib/utils'

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className={cn(container, 'flex flex-wrap items-center justify-between gap-x-6 py-4 text-sm text-muted-foreground')}>
        <p>
          {profile.name}, {profile.location}
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
          Back to top
        </a>
      </div>
    </footer>
  )
}
