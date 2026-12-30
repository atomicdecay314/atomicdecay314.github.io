import { About } from '@/components/portfolio/about'
import { Contact } from '@/components/portfolio/contact'
import { Hero } from '@/components/portfolio/hero'
import { PageShell } from '@/components/portfolio/page-shell'
import { Projects } from '@/components/portfolio/projects'
import { Timeline } from '@/components/portfolio/timeline'

export default function Page() {
  return (
    <PageShell home>
      <Hero />
      <Projects />
      <About />
      <Timeline />
      <Contact />
    </PageShell>
  )
}
