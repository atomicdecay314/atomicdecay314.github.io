'use client'

import { Copy, FileText } from 'lucide-react'
import { contact, profile } from '@/lib/site'
import { button, container } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { ResumeLink } from './resume-link'
import { SectionHeading } from './section-heading'
import { useUI } from './ui-provider'

export function Contact() {
  const { copyEmail } = useUI()

  return (
    <section aria-labelledby="contact-title" id="contact" className="border-t border-border bg-card/70">
      <div className={cn(container, 'grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]')}>
        <div>
          <SectionHeading id="contact-title" title={contact.title} />
          <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">{contact.body}</p>
        </div>

        <div>
          <a
            href={`mailto:${profile.email}`}
            className="tracking-display inline-block max-w-full py-2.5 text-[clamp(1.375rem,0.6rem+3.4vw,3rem)] leading-tight font-medium break-words text-foreground underline decoration-signal decoration-2 underline-offset-[0.2em] transition-colors hover:text-signal"
          >
            {/* If it has to break, it breaks after the @. */}
            {profile.email.split('@')[0]}@<wbr />
            {profile.email.split('@')[1]}
          </a>

          <div className="mt-6 grid grid-cols-2 gap-2.5 max-[18em]:grid-cols-1 sm:flex sm:flex-wrap">
            <button type="button" onClick={copyEmail} className={cn(button.primary, 'no-js:hidden')}>
              <Copy className="size-4" aria-hidden="true" />
              Copy email
            </button>
            <ResumeLink className={button.secondary}>
              <FileText className="size-4" aria-hidden="true" />
              View resume
            </ResumeLink>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={button.secondary}>
              <LinkedinIcon className="size-4" />
              LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className={button.secondary}>
              <GithubIcon className="size-4" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
