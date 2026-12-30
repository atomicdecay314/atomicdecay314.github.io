import { cn } from '@/lib/utils'

export function SectionHeading({ title, id, className }: { title: string; id?: string; className?: string }) {
  return (
    <h2 id={id} className={cn('tracking-display text-[min(1.875rem,13vw)]/[1.2] font-medium text-balance text-foreground md:text-4xl', className)}>
      {title}
    </h2>
  )
}
