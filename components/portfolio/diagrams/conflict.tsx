import { FileText, MessageSquare, TriangleAlert } from 'lucide-react'
import { DiagramFrame } from './frame'

function Source({ icon: Icon, name, children }: { icon: typeof FileText; name: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-block p-3 md:p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5 shrink-0" />
        <span className="truncate">{name}</span>
      </p>
      <p className="text-sm leading-relaxed text-foreground md:text-base">{children}</p>
    </div>
  )
}

const mark = (i: number) => ({ '--i': i }) as React.CSSProperties

/** How MediTrace catches two sources disagreeing. The sample session is the one in public/projects/meditrace-1.png. */
export function ConflictDiagram() {
  return (
    <DiagramFrame caption="From MediTrace’s sample session, with made-up patient data. A denial in the interview is checked against the lab report, and the app leaves the decision to the doctor.">
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <Source icon={MessageSquare} name="Interview">
            “I’ve <span className="booking-mark" style={mark(0)}>never had</span> any cholesterol problems”
          </Source>
          <Source icon={FileText} name="Lab report">
            Total Cholesterol: <span className="booking-mark" style={mark(1)}>245 mg/dL</span> (ref &lt; 200)
          </Source>
        </div>

        <svg viewBox="0 0 100 40" preserveAspectRatio="none" fill="none" className="h-10 w-full stroke-signal/60">
          {['M25 0V20H50V40', 'M75 0V20H50V40'].map((d) => (
            <path key={d} d={d} vectorEffect="non-scaling-stroke" className="conflict-line" />
          ))}
        </svg>

        <div className="conflict-flag flex items-start gap-3 rounded-xl border border-signal/60 bg-[color-mix(in_oklab,var(--signal)_10%,var(--card))] p-3 md:p-4">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-signal md:size-5" />
          <div className="text-sm leading-relaxed md:text-base">
            <p className="font-medium text-foreground">Conflict flagged</p>
            <p className="text-muted-foreground">Patient denies cholesterol problems. Records show 245 mg/dL.</p>
          </div>
        </div>

        <ol className="mt-6 grid grid-cols-2 border-t border-input text-xs leading-relaxed md:text-sm">
          {[
            { date: '10 Mar 2025', event: 'Total Cholesterol: 245 mg/dL', flagged: true },
            { date: '12 Mar 2025', event: 'Metformin 500mg' },
          ].map((e) => (
            <li key={e.date} className="relative pt-4 pr-3">
              <span className={e.flagged ? 'conflict-dot absolute -top-[5px] size-2.5 rounded-full bg-signal' : 'absolute -top-[5px] size-2.5 rounded-full bg-muted-foreground'} />
              <p className="text-muted-foreground tabular-nums">{e.date}</p>
              <p className="text-foreground">{e.event}</p>
            </li>
          ))}
        </ol>
      </div>
    </DiagramFrame>
  )
}
