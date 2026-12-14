/** Reads a design token from :root so script-drawn marks (charts, exports) stay on the token block. */
export const readToken = (name: string): string =>
  typeof window === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export const readTokens = <K extends string>(names: Record<K, string>): Record<K, string> => {
  const out = {} as Record<K, string>
  for (const k of Object.keys(names) as K[]) out[k] = readToken(names[k])
  return out
}
