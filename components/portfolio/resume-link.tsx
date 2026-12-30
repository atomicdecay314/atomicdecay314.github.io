'use client'

import { profile } from '@/lib/site'
import { useUI } from './ui-provider'

/**
 * A real link to the PDF, so it works without JavaScript and opens in a new tab
 * on request. Wider screens get the preview; phones go straight to the PDF.
 */
export function ResumeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const { openResume } = useUI()

  return (
    <a
      href={profile.resume}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        openResume()
      }}
    >
      {children}
    </a>
  )
}
