export type ClassValue = string | number | null | undefined | false | Record<string, boolean>

/** Minimal classnames combinator, avoids pulling in an extra dependency. */
export function cn(...values: ClassValue[]): string {
  const classes: string[] = []
  for (const value of values) {
    if (!value) continue
    if (typeof value === 'string' || typeof value === 'number') {
      classes.push(String(value))
    } else {
      Object.entries(value).forEach(([key, enabled]) => {
        if (enabled) classes.push(key)
      })
    }
  }
  return classes.join(' ')
}
