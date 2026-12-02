import { compactLayer, normalize } from './normalize.js'
import type { Pattern } from './types.js'

/**
 * A pattern as a short JSON string for saving and syncing. Defaults are left out, so a
 * stored pattern picks up nothing unexpected and stays small.
 */
export function encode(pattern: Pattern): string {
  const { layers, seed } = normalize(pattern)
  const out: Pattern = { layers: layers.map(compactLayer) }
  if (seed !== 1) out.seed = seed
  return JSON.stringify(out)
}

/** The pattern of an `encode`d string, checked and cleaned; null when it is not one. */
export function decode(text: string | null | undefined): Pattern | null {
  if (typeof text !== 'string' || !text.trimStart().startsWith('{')) return null
  try {
    const raw = JSON.parse(text) as unknown
    if (!raw || typeof raw !== 'object' || !Array.isArray((raw as Pattern).layers)) return null
    const { layers, seed } = normalize(raw as Pattern)
    return { layers: layers.map(compactLayer), seed }
  } catch {
    return null
  }
}

/** True for a string that `decode` turns into a pattern. */
export function isEncoded(text: unknown): text is string {
  return typeof text === 'string' && decode(text) !== null
}

/**
 * What an app stores, turned into a pattern: a name from `named` (e.g. the app's old pattern
 * ids or the gallery) or an encoded pattern. Undefined for nothing or an unknown name.
 */
export function resolve(value: string | Pattern | null | undefined, named: Record<string, Pattern> = {}): Pattern | undefined {
  if (!value) return undefined
  if (typeof value === 'object') return value
  if (Object.prototype.hasOwnProperty.call(named, value)) return named[value]
  return decode(value) ?? undefined
}
