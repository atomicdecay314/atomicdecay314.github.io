'use client'

import { useEffect } from 'react'
import { rememberProject } from '@/lib/project-return'

/** Makes the home page reopen its projects at this one. */
export function RememberProject({ id }: { id: string }) {
  useEffect(() => rememberProject(id), [id])
  return null
}
