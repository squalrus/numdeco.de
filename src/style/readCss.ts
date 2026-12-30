/** Every stylesheet's text by its path in src/, so the page always shows what the site really uses. */
export const STYLESHEETS: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(['../**/*.css', '!./*.css'], { query: '?raw', import: 'default', eager: true }),
  ).map(([path, css]) => [path.replace('../', ''), css]),
)

export interface Colour {
  name: string
  light: string
  dark: string
}

/** The colours a stylesheet defines, in its order. */
export function coloursIn(path: string): Colour[] {
  return [...(STYLESHEETS[path] ?? '').matchAll(/--([\w-]+): light-dark\((#\w+), (#\w+)\)/g)].map(
    ([, name, light, dark]) => ({ name: name!, light: light!, dark: dark! }),
  )
}

/** The stylesheets that use a colour. */
export function filesUsing(colour: string): string[] {
  return Object.keys(STYLESHEETS).filter((path) => STYLESHEETS[path]!.includes(`var(--${colour})`))
}

export interface TextSize {
  rem: number
  /** Its variable's name, such as "text-m". The large sizes have none. */
  name?: string
  /** How many rules set it. */
  count: number
  files: string[]
}

/** The named sizes that index.css defines, by name. */
export function textScale(): Map<string, number> {
  const found = (STYLESHEETS['index.css'] ?? '').matchAll(/--(text-\w+): ([\d.]+)rem;/g)
  return new Map([...found].map(([, name, rem]) => [name!, Number(rem)]))
}

/** Every fixed text size, smallest first. Leaves out those that follow the window or their parent. */
export function textSizes(): TextSize[] {
  const scale = textScale()
  const sizes = new Map<number, TextSize>([...scale].map(([name, rem]) => [rem, { rem, name, count: 0, files: [] }]))
  for (const [path, css] of Object.entries(STYLESHEETS)) {
    for (const [, value, name] of css.matchAll(/font-size: (?:([\d.]+)rem|var\(--(text-\w+)\));/g)) {
      const rem = name === undefined ? Number(value) : scale.get(name)
      if (rem === undefined) continue
      const size = sizes.get(rem) ?? { rem, count: 0, files: [] }
      sizes.set(rem, size)
      size.count++
      if (!size.files.includes(path)) size.files.push(path)
    }
  }
  return [...sizes.values()].sort((a, b) => a.rem - b.rem)
}
