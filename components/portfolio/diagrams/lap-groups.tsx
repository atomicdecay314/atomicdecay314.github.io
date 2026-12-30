import { DiagramFrame } from './frame'

// Invented laps with a pit stop at lap 12, only to show the shape of the idea. Higher is slower.
const predicted = [62, 60, 59, 59, 60, 61, 63, 65, 67, 70, 73, 108, 50, 48, 47, 47, 48, 49, 51, 53, 55, 58]
const gaps = [6, -4, -7, 3, -6, -9, 4, -8, -10, -5, -9, 6, -7, 4, -8, -6, -10, 3, -7, -9, -6, -8]
const actual = predicted.map((p, i) => p + gaps[i])

const x = (i: number) => 12 + (i / (predicted.length - 1)) * 576
const y = (v: number) => 168 - (v - 38) * 2
const line = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v)}`).join('')

const groups = ['P1 to P4', 'P5 to P8', 'P9 to P12', 'P13 to P16', 'P17 to P20']
const PICK = 1

/** How the F1 predictor's two models connect: the first one's errors help the second pick a group. */
export function LapGroupsDiagram() {
  return (
    <DiagramFrame caption="An illustration with invented laps, not a real race. XGBoost predicts each lap, then the LSTM reads the laps and the gaps to pick a finishing group.">
      <div className="p-4 md:p-6">
        <p className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground md:text-sm">
          <span className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-muted-foreground" />
            Predicted lap time
          </span>
          <span className="flex items-center gap-2 text-foreground">
            <span className="w-4 border-t-2 border-signal" />
            Actual lap time
          </span>
        </p>
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" fill="none" className="block h-44 w-full md:h-56">
          {predicted.map((p, i) => (
            <path
              key={i}
              d={`M${x(i)} ${y(p)}V${y(actual[i])}`}
              stroke="var(--signal)"
              strokeOpacity="0.4"
              strokeWidth="6"
              vectorEffect="non-scaling-stroke"
              className="lap-gap"
              style={{ '--i': i } as React.CSSProperties}
            />
          ))}
          <path d={line(predicted)} stroke="var(--muted-foreground)" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          <path d={line(actual)} stroke="var(--signal)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="lap-actual" />
        </svg>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground md:text-sm">
          <span>First lap</span>
          <span>Last lap</span>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-xs text-muted-foreground md:text-sm">Finishing group</p>
          <ol className="grid grid-cols-5 gap-1.5 max-[18em]:grid-cols-3 text-center text-xs leading-tight md:gap-2 md:text-sm">
            {groups.map((g, i) => (
              <li key={g} className="relative overflow-hidden rounded-md bg-block px-1 py-3 text-muted-foreground">
                {g}
                {i === PICK && (
                  <span className="lap-pick absolute inset-0 flex items-center justify-center bg-signal px-1 font-medium text-background">{g}</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DiagramFrame>
  )
}
