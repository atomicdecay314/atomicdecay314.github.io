import { FileText } from 'lucide-react'
import { IlluminatedHero } from '@/components/ui/illuminated-hero'
import { profile } from '@/lib/site'
import { button, buttonRow } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { ResumeLink } from './resume-link'

export function Hero() {
  return (
    <IlluminatedHero
      id="top"
      titleId="hero-title"
      lead={profile.headline.lead}
      focus={profile.headline.focus}
      rest={profile.headline.rest}
      description={profile.subheadline}
      // Short of a full screen, so the projects show below it.
      className="min-h-[84svh] pt-28 pb-24 md:pt-32"
    >
      <div className={cn(buttonRow, 'mt-9 w-full justify-center')}>
        <ResumeLink className={button.primary}>
          <FileText className="size-4" aria-hidden="true" />
          View resume
        </ResumeLink>
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className={button.secondary}>
          <GithubIcon className="size-4" />
          GitHub
        </a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={button.secondary}>
          <LinkedinIcon className="size-4" />
          LinkedIn
        </a>
      </div>
      <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
        <span className="text-foreground">{profile.status}</span>
        <span>{profile.location}</span>
      </p>
    </IlluminatedHero>
  )
}
