'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Check, CircleAlert } from 'lucide-react'
import { spring } from '@/lib/motion'
import type { ToastMessage } from './ui-provider'

export function Toast({ message }: { message: ToastMessage | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message.text}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={spring}
            className="glass-overlay flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-foreground"
          >
            {message.ok ? (
              <Check className="size-4 shrink-0 text-signal" aria-hidden="true" />
            ) : (
              <CircleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" />
            )}
            <span className="pointer-events-auto select-text">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
