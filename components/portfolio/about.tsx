import { bio, stack } from '@/lib/site'
import { container } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { SectionHeading } from './section-heading'

export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className={cn(container, 'py-20 md:py-28')}>
      <SectionHeading id="about-title" title="About" className="mb-8 md:mb-12" />

      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex max-w-[62ch] flex-col gap-5">
          {bio.map((line, i) => (
            <p key={line} className={i === 0 ? 'text-xl leading-snug text-pretty text-foreground md:text-2xl' : 'text-base leading-relaxed text-pretty text-muted-foreground'}>
              {line}
            </p>
          ))}
        </div>

        <dl className="flex flex-col">
          {stack.map((row) => (
            <div key={row.group} className="border-t border-border py-5 first:border-t-0 first:pt-0 md:first:pt-1">
              <dt className="text-sm text-muted-foreground">{row.group}</dt>
              <dd className="mt-1.5 text-base leading-relaxed text-pretty text-foreground">{row.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
