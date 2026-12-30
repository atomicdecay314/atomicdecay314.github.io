import { Fragment } from 'react'

export function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <figure aria-label={`Data flow: ${steps.join(' to ')}`}>
      <ol className="flex flex-col items-stretch gap-0 md:flex-row md:items-center">
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1
          return (
            <Fragment key={step}>
              <li
                className={
                  isLast
                    ? 'flex items-center justify-between gap-2 rounded-md border border-signal/40 bg-signal/5 px-3 py-2 md:flex-col md:justify-center md:text-center'
                    : 'flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 md:flex-col md:justify-center md:text-center'
                }
              >
                <span className="font-mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                <span className={isLast ? 'font-mono text-xs whitespace-nowrap text-signal' : 'font-mono text-xs whitespace-nowrap text-foreground'}>
                  {step}
                </span>
              </li>
              {!isLast && <Connector />}
            </Fragment>
          )
        })}
      </ol>
    </figure>
  )
}

function Connector() {
  return (
    <li aria-hidden="true" className="flex items-center justify-center md:flex-1">
      <svg className="h-5 w-3 md:hidden" viewBox="0 0 12 20">
        <line x1="6" y1="0" x2="6" y2="20" stroke="var(--signal)" strokeWidth="1" className="flow-line" opacity="0.7" />
      </svg>
      <svg className="hidden h-3 w-full min-w-4 md:block" viewBox="0 0 100 12" preserveAspectRatio="none">
        <line x1="0" y1="6" x2="100" y2="6" stroke="var(--signal)" strokeWidth="1" vectorEffect="non-scaling-stroke" className="flow-line" opacity="0.7" />
      </svg>
    </li>
  )
}
