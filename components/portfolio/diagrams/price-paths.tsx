import { DiagramFrame } from './frame'

// The inputs shown in public/projects/quantsim-2.png: SPY, at the money, one year.
const SPOT = 740.23
const VOLATILITY = 0.2072
const RATE = 0.05
const FORMULA = 79.36
const PATHS = 28
const STEPS = 48

/** Seeded, so the server draws the same picture every time. */
function normals(seed: number) {
  let state = seed
  const uniform = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform())
}

const drift = RATE - VOLATILITY ** 2 / 2
const y = (price: number) => Math.min(238, Math.max(2, 130 - (price - SPOT) * 0.26))

const next = normals(11)
const paths = Array.from({ length: PATHS }, () => {
  let price = SPOT
  let d = `M0 ${y(price)}`
  for (let i = 1; i <= STEPS; i++) {
    price *= Math.exp(drift / STEPS + VOLATILITY * Math.sqrt(1 / STEPS) * next())
    d += `L${((i / STEPS) * 600).toFixed(1)} ${y(price).toFixed(1)}`
  }
  return { d, pays: price > SPOT }
})

/** Running average of the discounted payoff as more paths are added, up to 5,000. */
function estimate(seed: number) {
  const draw = normals(seed)
  let total = 0
  let d = ''
  for (let i = 1; i <= 5000; i++) {
    total += Math.max(0, SPOT * Math.exp(drift + VOLATILITY * draw()) - SPOT) * Math.exp(-RATE)
    // Every path at first, then fewer, because the line has settled by then.
    if (i >= 10 && i % (i < 200 ? 5 : 50) === 0) {
      const at = 60 - (total / i - FORMULA) * 1.5
      d += `${d ? 'L' : 'M'}${((Math.log10(i / 10) / Math.log10(500)) * 600).toFixed(1)} ${Math.min(118, Math.max(2, at)).toFixed(1)}`
    }
  }
  return d
}
const average = estimate(5)

/** How QuantSim prices an option: simulate, average the payoffs, compare with the formula. */
export function PricePathsDiagram() {
  return (
    <DiagramFrame caption="Redrawn with the same inputs as the pricing screenshot. In that run, 5,000 paths gave a call price of $79.23, against $79.36 from Black-Scholes.">
      <div className="flex flex-col gap-6 p-4 text-xs text-muted-foreground md:p-6 md:text-sm">
        <div>
          <p className="mb-3 flex flex-wrap justify-between gap-x-4">
            <span>Simulated prices over one year</span>
            <span className="text-signal">Paths that pay out</span>
          </p>
          <svg viewBox="0 0 600 240" preserveAspectRatio="none" fill="none" className="block h-44 w-full md:h-56">
            {[false, true].map((pays) =>
              paths
                .filter((p) => p.pays === pays)
                .map((p, i) => (
                  <path
                    key={p.d}
                    d={p.d}
                    vectorEffect="non-scaling-stroke"
                    className="price-path"
                    stroke={pays ? 'var(--signal)' : 'var(--muted-foreground)'}
                    strokeOpacity={pays ? 0.7 : 0.4}
                    style={{ '--i': i } as React.CSSProperties}
                  />
                )),
            )}
            <path d={`M0 ${y(SPOT)}H600`} stroke="var(--foreground)" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="mt-2">Dashed line: strike price</p>
        </div>

        <div className="border-t border-border pt-5">
          <p className="mb-3">Average payoff as paths are added</p>
          <svg viewBox="0 0 600 120" preserveAspectRatio="none" fill="none" className="block h-24 w-full md:h-28">
            <path d="M0 60H600" stroke="var(--foreground)" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
            <path d={average} vectorEffect="non-scaling-stroke" stroke="var(--signal)" strokeWidth="2" className="price-average" />
          </svg>
          <p className="mt-2 flex justify-between gap-4">
            <span>10 paths</span>
            <span>Dashed line: Black-Scholes</span>
            <span>5,000</span>
          </p>
        </div>
      </div>
    </DiagramFrame>
  )
}
