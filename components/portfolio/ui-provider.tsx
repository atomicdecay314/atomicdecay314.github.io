'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { profile } from '@/lib/site'
import { CommandPalette } from './command-palette'
import { ResumeModal } from './resume-modal'
import { Toast } from './toast'

type UIContextValue = {
  openPalette: () => void
  openResume: () => void
  copyEmail: () => void
}

/** One at a time, so overlays never stack and share a single scroll lock. */
type OpenOverlay = 'palette' | 'resume' | null

export type ToastMessage = { text: string; ok: boolean }

/**
 * Back and Forward return to where the visitor was at once. With the site's smooth scrolling the
 * browser would glide there from the top of the page. Outlives the provider, which each page has its own of.
 */
let restoring: ReturnType<typeof setTimeout> | undefined
function restoreInstantly() {
  const { style } = document.documentElement
  style.scrollBehavior = 'auto'
  clearTimeout(restoring)
  restoring = setTimeout(() => style.removeProperty('scroll-behavior'), 1000)
}

/**
 * Jumping to a section by a plain #link makes a history entry the router did not write. It ignores those,
 * so coming Back to one from another page would change the address and nothing else. Such an entry is on
 * the page already showing, so it gets that page's router state.
 */
function useRouterStateOnJumps() {
  useEffect(() => {
    const page = window.history.state
    const mark = () => {
      if (!window.history.state) window.history.replaceState(page, '')
    }
    window.addEventListener('hashchange', mark)
    return () => window.removeEventListener('hashchange', mark)
  }, [])
}

const UIContext = createContext<UIContextValue | null>(null)

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used within UIProvider')
  return ctx
}

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [overlay, setOverlay] = useState<OpenOverlay>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const showToast = useCallback((message: ToastMessage) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), message.ok ? 2200 : 6000)
  }, [])

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      showToast({ text: `Copied ${profile.email}`, ok: true })
    } catch {
      showToast({ text: `Couldn’t copy. The address is ${profile.email}`, ok: false })
    }
  }, [showToast])

  const close = useCallback(() => setOverlay(null), [])
  const openPalette = useCallback(() => setOverlay('palette'), [])

  const openResume = useCallback(() => {
    // The page is unreadable in a phone-sized preview, so open the PDF itself.
    if (window.matchMedia('(min-width: 640px)').matches) setOverlay('resume')
    else window.location.assign(profile.resume)
  }, [])

  useRouterStateOnJumps()

  // Tells the script in app/layout.tsx that the page is interactive.
  useEffect(() => {
    document.documentElement.dataset.hydrated = ''
    delete document.documentElement.dataset.noJs
  }, [])

  useEffect(() => {
    // Captured, to run before the router changes the page. Never removed: every page shares this one
    // function, so adding it again does nothing, but the page being left would remove it for the next.
    window.addEventListener('popstate', restoreInstantly, true)
  }, [])

  const paletteOpen = overlay === 'palette'
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (paletteOpen) close()
        else openPalette()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [close, openPalette, paletteOpen])

  const value = useMemo<UIContextValue>(
    () => ({ openPalette, openResume, copyEmail }),
    [copyEmail, openPalette, openResume],
  )

  return (
    <UIContext.Provider value={value}>
      {/* Under reduced motion, movement and scaling become instant; fades stay. */}
      <MotionConfig reducedMotion="user">
        {children}
        <CommandPalette open={paletteOpen} onClose={close} onOpenResume={openResume} onCopyEmail={copyEmail} />
        <ResumeModal open={overlay === 'resume'} onClose={close} />
        <Toast message={toast} />
      </MotionConfig>
    </UIContext.Provider>
  )
}
