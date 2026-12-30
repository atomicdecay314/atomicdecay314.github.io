'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Copy, CornerDownLeft, Download, FileText, Search, SquareStack } from 'lucide-react'
import { profile, projectPath, projects, sections } from '@/lib/site'
import { motion } from 'framer-motion'
import { spring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Overlay } from './overlay'
import { GithubIcon, LinkedinIcon } from './brand-icons'

type Command = {
  id: string
  group: 'Projects' | 'Navigate' | 'Actions' | 'Links'
  label: string
  hint?: string
  icon: React.ReactNode
  run: () => void
}

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
  onOpenResume: () => void
  onCopyEmail: () => void
}

export function CommandPalette({ open, ...actions }: CommandPaletteProps) {
  return (
    <Overlay open={open} onClose={actions.onClose} label="Command palette" variant="top" className="max-w-lg overflow-hidden">
      <PaletteBody {...actions} />
    </Overlay>
  )
}

function PaletteBody({ onClose, onOpenResume, onCopyEmail }: Omit<CommandPaletteProps, 'open'>) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo<Command[]>(() => {
    const iconClass = 'size-4'
    return [
      ...sections.map((s) => ({
        id: `nav-${s.id}`,
        group: 'Navigate' as const,
        label: `Go to ${s.label}`,
        icon: <ArrowRight className={iconClass} aria-hidden="true" />,
        run: () => {
          const section = document.getElementById(s.id)
          if (section) section.scrollIntoView()
          else router.push(`/#${s.id}`)
        },
      })),
      ...projects.map((p) => ({
        id: `project-${p.id}`,
        group: 'Projects' as const,
        label: p.title,
        hint: 'Project page',
        icon: <SquareStack className={iconClass} aria-hidden="true" />,
        run: () => router.push(projectPath(p.id)),
      })),
      { id: 'copy-email', group: 'Actions', label: 'Copy email', hint: profile.email, icon: <Copy className={iconClass} aria-hidden="true" />, run: onCopyEmail },
      { id: 'resume', group: 'Actions', label: 'View resume', hint: 'Preview', icon: <FileText className={iconClass} aria-hidden="true" />, run: onOpenResume },
      {
        id: 'resume-dl',
        group: 'Actions',
        label: 'Download resume PDF',
        icon: <Download className={iconClass} aria-hidden="true" />,
        run: () => {
          const a = document.createElement('a')
          a.href = profile.resume
          a.download = 'Akshay_Chitre_Resume.pdf'
          a.click()
        },
      },
      { id: 'github', group: 'Links', label: 'Open GitHub', hint: 'atomicdecay314', icon: <GithubIcon className={iconClass} />, run: () => window.open(profile.github, '_blank', 'noopener,noreferrer') },
      { id: 'linkedin', group: 'Links', label: 'Open LinkedIn', hint: 'akshayrchitre', icon: <LinkedinIcon className={iconClass} />, run: () => window.open(profile.linkedin, '_blank', 'noopener,noreferrer') },
    ]
  }, [onCopyEmail, onOpenResume, router])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((c) => `${c.label} ${c.hint ?? ''} ${c.group}`.toLowerCase().includes(q))
  }, [commands, query])

  const activeIndex = Math.min(active, Math.max(filtered.length - 1, 0))

  const activeId = filtered[activeIndex]?.id
  useEffect(() => {
    if (activeId) document.getElementById(`cmd-${activeId}`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [activeId])

  function execute(command: Command | undefined) {
    if (!command) return
    onClose()
    requestAnimationFrame(() => command.run())
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (event.key === 'Enter') {
      if (event.nativeEvent.isComposing || event.keyCode === 229) return
      event.preventDefault()
      execute(filtered[activeIndex])
    }
  }

  const groups = ['Navigate', 'Projects', 'Actions', 'Links'] as const

  return (
    <div>
      <div className="flex items-center gap-3 border-b border-hairline px-4">
        <Search className="size-4 text-muted-foreground" aria-hidden="true" />
        <input
          data-autofocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects, sections and links"
          aria-label="Search commands"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={filtered[activeIndex] ? `cmd-${filtered[activeIndex].id}` : undefined}
          className="h-13 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <kbd className="rounded border border-hairline px-1.5 py-0.5 text-xs text-muted-foreground">ESC</kbd>
      </div>

      <ul id="palette-list" role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-2">
        {filtered.length === 0 && (
          <li className="px-3 py-8 text-center text-sm text-balance text-muted-foreground">
            Nothing matches &ldquo;{query}&rdquo;. Try a project name, &ldquo;resume&rdquo; or &ldquo;email&rdquo;.
          </li>
        )}
        {groups.map((group) => {
          const items = filtered.filter((c) => c.group === group)
          if (items.length === 0) return null
          return (
            <li key={group} role="presentation">
              <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">{group}</p>
              <ul role="presentation">
                {items.map((c) => {
                  const index = filtered.indexOf(c)
                  const isActive = index === activeIndex
                  return (
                    <li
                      key={c.id}
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => setActive(index)}
                      onClick={() => execute(c)}
                      className={cn(
                        'relative isolate flex cursor-pointer items-center gap-3 rounded-lg min-h-11 px-3 py-2 text-sm transition-colors',
                        isActive ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="palette-active"
                          transition={spring}
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 rounded-lg border border-hairline bg-foreground/[0.06] shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--glass-tint)_10%,transparent)]"
                        />
                      )}
                      <span className={cn(isActive && 'text-signal')}>{c.icon}</span>
                      <span className="flex-1">{c.label}</span>
                      {c.hint && <span className="hidden text-xs text-muted-foreground sm:inline">{c.hint}</span>}
                      {isActive && <CornerDownLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>

      <div className="hidden items-center justify-between border-t sm:flex border-hairline px-4 py-2 text-xs text-muted-foreground">
        <span>↑↓ navigate · ↵ select</span>
        <span>Ctrl or ⌘ + K to open and close</span>
      </div>
    </div>
  )
}
