import { DiagramFrame } from './frame'

type Cover = 'forest' | 'farm' | 'urban' | 'water' | 'soil'

// Hectares, from the full report in public/projects/land-cover-2.png.
const classes: { id: Cover; label: string; colour: string; change: number }[] = [
  { id: 'forest', label: 'Forest', colour: '#2f7d55', change: -163 },
  { id: 'soil', label: 'Bare soil', colour: '#e6d8bd', change: 88 },
  { id: 'farm', label: 'Farmland', colour: '#d0a63a', change: 68 },
  { id: 'urban', label: 'Urban', colour: '#c9446f', change: 18 },
  { id: 'water', label: 'Water', colour: '#4f93df', change: -11 },
]

// The report's test scene, redrawn on a coarse grid. Edges are fractions of the scene.
const N = 20
const inside = (x: number, y: number, box: number[]) => x > box[0] && x < box[1] && y > box[2] && y < box[3]

function before(x: number, y: number): Cover {
  if (y > 0.82) return 'farm'
  if (inside(x, y, [0.7, 0.86, 0.04, 0.16])) return 'urban'
  if (Math.abs(x - (0.6 - 0.146 * y)) < 0.027) return 'water'
  return 'forest'
}

function after(x: number, y: number): Cover {
  if (inside(x, y, [0.7, 0.94, 0.04, 0.235])) return 'urban'
  if (inside(x, y, [0.505, 0.7, 0.155, 0.78])) return 'soil'
  if (inside(x, y, [0.7, 0.9, 0.235, 0.78])) return 'farm'
  const clearings = [[0.2, 0.25, 0.23, 0.28], [0.43, 0.48, 0.21, 0.26], [0.1, 0.15, 0.58, 0.63], [0.1, 0.15, 0.66, 0.71], [0.38, 0.46, 0.61, 0.69]]
  if (clearings.some((c) => inside(x, y, c))) return 'soil'
  return before(x, y)
}

const cells = Array.from({ length: N * N }, (_, i) => {
  const col = i % N
  const row = Math.floor(i / N)
  const x = (col + 0.5) / N
  const y = (row + 0.5) / N
  return { square: `M${col} ${row}h1v1h-1z`, from: before(x, y), to: after(x, y) }
})
const path = (keep: (cell: (typeof cells)[number]) => boolean) => cells.filter(keep).map((c) => c.square).join('')

function Map({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <svg viewBox={`0 0 ${N} ${N}`} shapeRendering="crispEdges" className="block w-full rounded-md">
        {children}
      </svg>
      <p className="mt-2 text-xs text-muted-foreground md:text-sm">{label}</p>
    </div>
  )
}

const widest = Math.max(...classes.map((c) => Math.abs(c.change)))

/** How two classified maps become a change map and a number of hectares. */
export function ChangeMapDiagram() {
  return (
    <DiagramFrame caption="The simulated test scene, redrawn at low resolution. The hectares are the net change reported by the full-size run.">
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-3 gap-3 max-[18em]:grid-cols-2 md:gap-4">
          {(['from', 'to'] as const).map((date) => (
            <Map key={date} label={date === 'from' ? 'July 2022' : 'July 2023'}>
              {classes.map((c) => (
                <path key={c.id} d={path((cell) => cell[date] === c.id)} fill={c.colour} />
              ))}
            </Map>
          ))}
          <Map label="Changed">
            <rect width={N} height={N} fill="var(--block)" />
            <path d={path((cell) => cell.from !== cell.to)} fill="var(--signal)" className="change-scan" />
          </Map>
        </div>

        <dl className="mt-6 flex flex-col gap-2.5 text-xs md:text-sm">
          {classes.map((c, i) => (
            <div key={c.id} className="grid grid-cols-[5rem_1fr_4.25rem] items-center gap-3 max-[18em]:grid-cols-[1fr_auto] max-[18em]:gap-y-1.5">
              <dt className="text-muted-foreground">{c.label}</dt>
              <dd className="relative h-3 max-[18em]:order-last max-[18em]:col-span-2">
                <span className="absolute inset-y-[-3px] left-[65%] w-px bg-input" />
                <span
                  className="change-bar absolute inset-y-0 rounded-[2px]"
                  style={{
                    ...({ '--i': i } as React.CSSProperties),
                    background: c.colour,
                    width: `${(Math.abs(c.change) / widest) * 64}%`,
                    ...(c.change < 0 ? { right: '35%', transformOrigin: 'right' } : { left: '65%', transformOrigin: 'left' }),
                  }}
                />
              </dd>
              <dd className="text-right text-foreground tabular-nums">{`${c.change < 0 ? '−' : '+'}${Math.abs(c.change)} ha`}</dd>
            </div>
          ))}
        </dl>
      </div>
    </DiagramFrame>
  )
}
