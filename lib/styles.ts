/** Shared button and link styles. Every one is at least 44px tall for touch. */
const base = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-200'

export const button = {
  primary: `${base} bg-primary text-primary-foreground hover:bg-primary/85`,
  secondary: `${base} border border-input text-foreground hover:border-muted-foreground/50 hover:bg-secondary`,
}

/** On phones the first button takes a full row and the rest share the next one. */
export const buttonRow = 'flex flex-wrap gap-2.5 max-[30rem]:*:flex-1 max-[30rem]:[&>:first-child]:basis-full'

export const container = 'mx-auto w-full max-w-6xl px-5 md:px-8'
