import { cn } from '@/lib/utils'

// Adapted from "Illuminated Hero" by @shaban:
// https://21st.dev/@shaban/components/illuminated-hero

/** Glow layers, painted in order beneath the text: a white core, cyan light, then falloff. */
const layers = [
  { blur: 'blur4', matrix: '0.965 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.8 0', dy: 0 },
  { blur: 'blur19', matrix: '0.1 0 0 0 0  0 0.62 0 0 0  0 0 0.75 0 0  0 0 0 1 0', dy: 2 },
  { blur: 'blur9', matrix: '0.25 0 0 0 0  0 0.88 0 0 0  0 0 1 0 0  0 0 0 0.65 0', dy: 2 },
  { blur: 'blur30', matrix: '0.13 0 0 0 0  0 0.8 0 0 0  0 0 0.95 0 0  0 0 0 1 0', dy: 2 },
  { blur: 'blur30', matrix: '0 0 0 0 0  0 0.28 0 0 0  0 0 0.38 0 0  0 0 0 1 0', dy: 16 },
  { blur: 'blur30', matrix: '0.06 0 0 0 0  0 0.28 0 0 0  0 0 0.36 0 0  0 0 0 1 0', dy: 64 },
  { blur: 'blur30', matrix: '0.04 0 0 0 0  0 0.14 0 0 0  0 0 0.18 0 0  0 0 0 1 0', dy: 64 },
  { blur: 'blur30', matrix: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.68 0', dy: 64 },
]

type IlluminatedHeroProps = {
  id?: string
  titleId?: string
  /** The headline in three parts; only `focus` is lit. */
  lead: string
  focus: string
  rest: string
  description: string
  className?: string
  children?: React.ReactNode
}

export function IlluminatedHero({ id, titleId, lead, focus, rest, description, className, children }: IlluminatedHeroProps) {
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn('relative isolate flex w-full flex-col items-center justify-center overflow-hidden px-5 text-center', className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-1/2 -z-10 mask-b-from-86% mask-b-to-100% w-full max-w-[44em] -translate-x-1/2 text-[calc(var(--size)*0.022)] [--factor:min(1000px,100vh)] [--size:min(var(--factor),100vw)]"
      >
        <div className="illuminated-arc-top absolute size-full scale-[1.2] rounded-[100em]" />
        <div className="illuminated-arc-bottom absolute size-full scale-[1.2] rounded-[100em]" />
      </div>

      {/* The vw cap only matters with enlarged text: it keeps the longest word on a phone screen. */}
      <h1 id={titleId} className="tracking-display text-[min(clamp(2.25rem,1.4rem+3.8vw,4.75rem),14vw)] leading-[1.08] font-semibold text-foreground">
        {/* Raised above the lit words, whose glow ends in dark falloff layers. */}
        <span className="relative z-10 block">{lead} </span>
        <span className="illuminated-text relative mx-auto block w-fit text-balance" data-text={focus}>
          {focus}
        </span>{' '}
        <span className="relative z-10 block text-balance">{rest}</span>
      </h1>

      {/* The soft patch keeps background particles out of the small text. */}
      <div className="relative mt-7 flex flex-col items-center before:absolute before:-inset-x-2 before:-inset-y-1 before:-z-10 before:rounded-[3rem] before:bg-background/90 before:blur-xl forced-colors:before:hidden md:before:-inset-x-6">
        <p className="max-w-[56ch] text-base leading-relaxed text-pretty text-[#bdc2c9] md:text-lg">{description}</p>
        {children}
      </div>

      <svg aria-hidden="true" className="absolute size-0">
        <filter id="illuminated-glow" colorInterpolationFilters="sRGB" x="-50%" y="-200%" width="200%" height="500%">
          {[4, 9, 19, 30].map((n) => (
            <feGaussianBlur key={n} in="SourceGraphic" stdDeviation={n} result={`blur${n}`} />
          ))}
          {layers.map((layer, i) => [
            <feColorMatrix key={`c${i}`} in={layer.blur} type="matrix" values={layer.matrix} result={`color${i}`} />,
            <feOffset key={`o${i}`} in={`color${i}`} dx="0" dy={layer.dy} result={`layer${i}`} />,
          ])}
          <feMerge>
            {layers.map((_, i) => (
              <feMergeNode key={i} in={`layer${i}`} />
            ))}
            <feMergeNode in="layer0" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
    </section>
  )
}
