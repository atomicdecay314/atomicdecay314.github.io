'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/utils'

type OverlayProps = {
  open: boolean
  onClose: () => void
  label: string
  variant?: 'center' | 'top' | 'drawer'
  className?: string
  children: React.ReactNode
}

const panelMotion = {
  center: { initial: { opacity: 0, scale: 0.97, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.97, y: 8 } },
  top: { initial: { opacity: 0, scale: 0.98, y: -8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.98, y: -8 } },
  drawer: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'

/** Skips controls hidden at this screen size, which cannot take focus. */
function focusable(panel: HTMLElement) {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((node) => node.getClientRects().length > 0)
}

export function Overlay({ open, onClose, label, variant = 'center', className, children }: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    returnFocusRef.current = document.activeElement as HTMLElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current
      const autofocus = panel?.querySelector<HTMLElement>('[data-autofocus]')
      ;(autofocus ?? (panel && focusable(panel)[0]) ?? panel)?.focus({ preventScroll: true })
    })

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const nodes = focusable(panelRef.current)
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      returnFocusRef.current?.focus?.({ preventScroll: true })
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex',
            variant === 'center' && 'items-center justify-center p-4',
            variant === 'top' && 'items-start justify-center px-4 pt-[12vh]',
            variant === 'drawer' && 'justify-end',
          )}
        >
          <motion.div
            className="absolute inset-0 bg-background/75"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            {...panelMotion[variant]}
            transition={spring}
            className={cn(
              'glass-overlay relative outline-none',
              variant === 'drawer' ? 'm-2 h-[calc(100%-1rem)] w-full max-w-2xl rounded-2xl' : 'w-full rounded-2xl',
              className,
            )}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
