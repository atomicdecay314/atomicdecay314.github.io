import { cn } from '@/lib/utils'
import { DiagramFrame } from './frame'

const START = 9
const END = 16
const hours = Array.from({ length: END - START }, (_, i) => START + i)

type Block = { from: number; to: number; label: string; isNew?: boolean }

// The sample day shown in public/projects/dental-1.png.
const doctors: { name: string; blocks: Block[]; gap?: { from: number; to: number } }[] = [
  {
    name: 'Dr. Mehta',
    gap: { from: 10.83, to: 13 },
    blocks: [
      { from: 10, to: 10.75, label: 'Filling' },
      { from: 11.25, to: 11.75, label: 'Cleaning', isNew: true },
      { from: 13, to: 13.5, label: 'Cleaning' },
      { from: 15, to: 15.75, label: 'Filling' },
    ],
  },
  {
    name: 'Dr. Kumar',
    blocks: [
      { from: 9.5, to: 11, label: 'Implant' },
      { from: 14, to: 15, label: 'Extraction' },
    ],
  },
  { name: 'Dr. Singh', blocks: [] },
]

const place = (from: number, to: number) => ({
  top: `${((from - START) / (END - START)) * 100}%`,
  height: `${((to - from) / (END - START)) * 100}%`,
})

function Mark({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <span className="booking-mark" style={{ '--i': i } as React.CSSProperties}>
      {children}
    </span>
  )
}

/** How Apex turns one sentence into a booking. Animated once, in globals.css. */
export function BookingDiagram() {
  return (
    <DiagramFrame caption="A booking in Apex Dental Scheduler, with sample data. Gemini reads the request, and ordinary code finds the slot.">
        <p className="border-b border-border px-5 py-4 text-base leading-relaxed text-foreground">
          Book a <Mark i={0}>cleaning</Mark> for <Mark i={1}>Neha Kulkarni</Mark> on <Mark i={2}>30 December</Mark> at{' '}
          <Mark i={3}>11:15am</Mark>
        </p>

        <div className="grid grid-cols-[2.75rem_repeat(3,minmax(0,1fr))] pr-3 pb-3 text-xs">
          <span />
          {doctors.map((d) => (
            <span key={d.name} className="py-3 pl-2 text-muted-foreground">
              {d.name}
            </span>
          ))}

          <div className="relative h-64 md:h-72">
            {hours.map((h) => (
              <span key={h} className="absolute right-2 -translate-y-1/2 text-muted-foreground tabular-nums first:translate-y-0" style={{ top: place(h, h).top }}>
                {h}
              </span>
            ))}
          </div>
          {doctors.map((d) => (
            <div key={d.name} className="relative h-64 border-l border-border md:h-72">
              {hours.map((h) => (
                <span key={h} className="absolute inset-x-0 border-t border-border" style={{ top: place(h, h).top }} />
              ))}
              {d.gap && (
                <span
                  className="booking-gap absolute inset-x-1 rounded-md border border-dashed border-signal/45"
                  style={place(d.gap.from, d.gap.to)}
                />
              )}
              {d.blocks.map((b) => (
                <span
                  key={b.from}
                  className={cn(
                    'absolute inset-x-1 flex items-center overflow-hidden rounded-md px-2 leading-none',
                    b.isNew ? 'booking-new bg-signal font-medium text-background' : 'bg-block text-foreground/80',
                  )}
                  style={place(b.from, b.to)}
                >
                  {b.label}
                </span>
              ))}
            </div>
          ))}
        </div>
    </DiagramFrame>
  )
}
