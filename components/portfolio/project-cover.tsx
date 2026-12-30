import { ViewTransition } from 'react'
import { coverSizes, previewSrcSet } from '@/lib/previews'
import type { Project } from '@/lib/site'

const line = 'var(--muted-foreground)'
const accent = 'var(--signal)'

// Line art per project, drawn in the lower part of an 800x500 canvas.
const art: Record<string, React.ReactNode> = {
  // Dependency graph with one node's blast radius lit.
  'blast-radius-mcp': (
    <>
      {[60, 115, 175].map((r, i) => (
        <circle key={r} cx="560" cy="330" r={r} stroke={accent} opacity={0.5 - i * 0.14} strokeDasharray="4 6" />
      ))}
      <path d="M560 330 620 270M560 330 505 385M560 330 650 385M620 270 710 235M505 385 400 410M650 385 720 440M505 385 540 460" stroke={accent} opacity="0.8" />
      <path d="M400 410 270 370M270 370 160 430M270 370 180 310M400 410 330 470" stroke={line} opacity="0.4" />
      {[[620, 270], [505, 385], [650, 385]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" fill="var(--card)" stroke={accent} />)}
      {[[710, 235], [400, 410], [720, 440], [540, 460], [270, 370], [160, 430], [180, 310], [330, 470]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="var(--card)" stroke={line} />
      ))}
      <circle cx="560" cy="330" r="13" fill={accent} />
    </>
  ),
  // Documents feeding one timeline, with a flagged conflict.
  meditrace: (
    <>
      {[90, 260, 430, 600].map((x, i) => (
        <g key={x} stroke={i === 2 ? accent : line} opacity={i === 2 ? 1 : 0.55}>
          <rect x={x} y="245" width="110" height="120" rx="10" fill="var(--card)" />
          <path d={`M${x + 20} 275h70M${x + 20} 297h50M${x + 20} 319h62`} />
          <path d={`M${x + 55} 365v55`} strokeDasharray="4 5" />
        </g>
      ))}
      <path d="M50 430h700" stroke={line} opacity="0.6" />
      {[145, 315, 655].map((x) => <circle key={x} cx={x} cy="430" r="8" fill="var(--card)" stroke={line} />)}
      <circle cx="485" cy="430" r="20" stroke={accent} opacity="0.4" />
      <circle cx="485" cy="430" r="9" fill={accent} />
    </>
  ),
  // Day timetable with the newest booking filling a gap.
  'apex-dental-scheduler': (
    <>
      {[250, 325, 400].map((y) => <path key={y} d={`M50 ${y + 65}h700`} stroke={line} opacity="0.25" />)}
      {[50, 190, 330, 470, 610, 750].map((x) => <path key={x} d={`M${x} 240v230`} stroke={line} opacity="0.2" strokeDasharray="3 6" />)}
      {[[60, 250, 150], [225, 250, 220], [560, 250, 120], [120, 325, 190], [510, 325, 230], [60, 400, 110], [200, 400, 250], [600, 400, 140]].map(([x, y, w]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height="52" rx="10" fill="var(--secondary)" stroke={line} strokeOpacity="0.45" />
      ))}
      <rect x="325" y="325" width="170" height="52" rx="10" fill={accent} fillOpacity="0.14" stroke={accent} />
    </>
  ),
  // Classified pixels, changed ones lit.
  'land-cover-change-detector': (
    <>
      {Array.from({ length: 108 }, (_, i) => {
        const col = i % 18
        const row = Math.floor(i / 18)
        const changed = (col - 11) ** 2 + ((row - 3) * 1.6) ** 2 < 11
        const cls = (col * 3 + row * 5 + ((col * row) % 4)) % 5
        return (
          <rect
            key={i}
            x={50 + col * 39}
            y={238 + row * 39}
            width="34"
            height="34"
            rx="5"
            fill={changed ? accent : line}
            opacity={changed ? 0.35 + cls * 0.13 : 0.06 + cls * 0.05}
          />
        )
      })}
    </>
  ),
  // A smooth distribution snapped to quantized levels.
  'local-llm-inference': (
    <>
      {[12, 26, 52, 92, 142, 186, 206, 186, 142, 92, 52, 26, 12].map((h, i) => (
        <rect key={i} x={54 + i * 54} y={460 - h} width="44" height={h} rx="5" fill={i === 6 ? accent : line} fillOpacity={i === 6 ? 0.25 : 0.1} stroke={i === 6 ? accent : line} strokeOpacity={i === 6 ? 1 : 0.45} />
      ))}
      <path d="M50 455C230 445 270 250 400 250S570 445 750 455" stroke={accent} strokeDasharray="5 6" />
    </>
  ),
  // Simulated price paths fanning out from one spot price.
  'quantsim-pro': (
    <>
      <path d="M50 465h700M50 465V240" stroke={line} opacity="0.35" />
      <path d="M50 370 110 358 170 372 230 340 290 348 350 310 410 322 470 290 530 300 590 262 650 270 750 235" stroke={line} opacity="0.5" />
      <path d="M50 370 110 380 170 366 230 384 290 372 350 392 410 380 470 402 530 388 590 398 650 378 750 392" stroke={line} opacity="0.5" />
      <path d="M50 370 110 384 170 378 230 402 290 398 350 420 410 408 470 432 530 424 590 446 650 438 750 452" stroke={line} opacity="0.5" />
      <path d="M50 370 110 362 170 376 230 356 290 366 350 338 380 340 385 408 450 396 510 372 570 380 630 340 690 346 750 312" stroke={accent} strokeWidth="2.5" />
      <circle cx="50" cy="370" r="7" fill={accent} />
      <circle cx="750" cy="312" r="7" fill={accent} />
    </>
  ),
  // Circuit outline with telemetry underneath.
  'f1-predictor': (
    <>
      <path d="M430 400C390 370 420 330 470 335S540 300 520 270 570 215 620 235 740 250 735 300 680 340 690 375 640 440 580 420 470 430 430 400Z" stroke={line} strokeWidth="10" opacity="0.25" strokeLinejoin="round" />
      <path d="M430 400C390 370 420 330 470 335S540 300 520 270 570 215 620 235" stroke={accent} strokeWidth="2.5" />
      <circle cx="620" cy="235" r="9" fill={accent} />
      <path d="M50 330h40l14-45h52l12 62h36l16-78h70l14 60h46" stroke={accent} opacity="0.8" />
      <path d="M50 430h34l14-30h60l18 38h50l12-52h64l10 30h38" stroke={line} opacity="0.6" />
    </>
  ),
}

// Plain gradients rather than blurred layers: the wheel paints every card 16 times.
const glow = (base: string, a: string, b: string, c: string) =>
  `radial-gradient(75% 90% at 8% 12%, ${a}, transparent 70%), radial-gradient(70% 85% at 95% 30%, ${b}, transparent 70%), radial-gradient(90% 80% at 45% 110%, ${c}, transparent 72%), ${base}`

const backdrops: Record<string, string> = {
  meditrace: glow('#5d6f9e', '#8fb0dc', '#e09a8a', '#c3a3b8'),
  'apex-dental-scheduler': glow('#1f6f86', '#2f9fb4', '#2b4f9a', '#7cc7bd'),
  'land-cover-change-detector': glow('#3f5c43', '#6f9468', '#b89a5a', '#2c5a5c'),
  'quantsim-pro': glow('#6b4d33', '#c08a4a', '#8a4a3c', '#3f4a5e'),
  'f1-predictor': glow('#5a2a2e', '#b8473f', '#3a3f52', '#8c5a4a'),
}

/** The coloured surface a project's screenshot sits on. */
export function coverBackdrop(id: string) {
  return backdrops[id] ?? glow('#2a3a42', '#3f6470', '#33425e', '#4a5a60')
}

function wrap(title: string, max = 26) {
  return title.split(' ').reduce<string[]>((rows, word) => {
    const last = rows[rows.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= max) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(word)
    return rows
  }, [])
}

/** An 8:5 cover on a coloured backdrop. Uses the project's first screenshot once it is known to exist. */
export function ProjectCover({ project, image, morph }: { project: Project; image?: string; /** Lets the picture grow into the one on the project's page. */ morph?: boolean }) {
  const picture = (
    // The same percentage on every side keeps the 8:5 shape.
    <div className="absolute inset-[4%] overflow-hidden rounded-lg bg-card shadow-[0_12px_32px_-8px_rgb(0_0_0/0.5)] md:inset-[5.5%] md:rounded-xl">
      {image ? <img src={image} srcSet={previewSrcSet(image)} sizes={coverSizes} alt="" draggable={false} className="size-full object-cover object-top" /> : <CoverArt project={project} />}
    </div>
  )
  return (
    <div className="absolute inset-0" style={{ background: coverBackdrop(project.id) }}>
      {morph ? <CoverMorph id={project.id}>{picture}</CoverMorph> : picture}
    </div>
  )
}

/** Pairs a project's picture on one page with the same picture on the next. Styled in globals.css. */
export function CoverMorph({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`cover-${id}`} share="cover" default="none">
      {children}
    </ViewTransition>
  )
}

/** The line drawing without its title, for places that already show one. */
export function CoverDrawing({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 205 800 260" fill="none" strokeWidth="1.5" aria-hidden="true" className={className}>
      {art[id]}
    </svg>
  )
}

function CoverArt({ project }: { project: Project }) {
  return (
    <svg viewBox="0 0 800 500" fill="none" strokeWidth="1.5" className="block size-full">
      <text fill="var(--foreground)" fontSize="50" fontWeight="500" letterSpacing="-1.5">
        {wrap(project.title).map((row, i) => (
          <tspan key={row} x="50" y={98 + i * 56}>
            {row}
          </tspan>
        ))}
      </text>
      {art[project.id]}
    </svg>
  )
}
