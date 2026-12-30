import { AsmrBackground } from '@/components/ui/asmr-background'
import { SiteFooter } from './site-footer'
import { SiteNav } from './site-nav'
import { UIProvider } from './ui-provider'

/** Background, navigation, dialogs and footer shared by every page. */
export function PageShell({ home, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <UIProvider>
      <AsmrBackground brightWithin={home ? 'top' : undefined} className={home ? undefined : 'opacity-35'} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-50 -translate-y-24 opacity-0 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground focus:translate-y-0 focus:opacity-100"
      >
        Skip to content
      </a>
      <SiteNav home={home} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </UIProvider>
  )
}
