'use client'

import { Download, ExternalLink, X } from 'lucide-react'
import { profile } from '@/lib/site'
import { button } from '@/lib/styles'
import { cn } from '@/lib/utils'
import { Overlay } from './overlay'

export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Overlay open={open} onClose={onClose} label="Resume preview" className="flex h-[92vh] max-w-4xl flex-col overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-hairline py-2 pr-2 pl-5">
        <h2 className="truncate text-base font-medium text-foreground">Resume</h2>
        <div className="flex items-center gap-2">
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" className={cn(button.secondary, 'px-4')}>
            <ExternalLink className="size-4" aria-hidden="true" />
            Open PDF
          </a>
          <a href={profile.resume} download="Akshay_Chitre_Resume.pdf" className={cn(button.primary, 'px-4')}>
            <Download className="size-4" aria-hidden="true" />
            Download
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume preview"
            className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>
      {/* An image rather than an embedded PDF viewer, which swallows Escape and shrinks the page.
          After changing the PDF, run `pnpm resume-preview`. */}
      <div tabIndex={0} role="group" aria-label="Resume page" className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white -outline-offset-2">
        <img
          src="/resume-preview.webp"
          alt="Akshay Chitre’s one-page resume. Open the PDF for text you can select or have read aloud."
          width={1530}
          height={1980}
          className="h-auto w-full"
        />
      </div>
    </Overlay>
  )
}
