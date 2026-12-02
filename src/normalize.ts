import { MOTIFS, STRUCTURES, type Layer, type Layout, type Motif, type Pattern, type Shape } from './types.js'

export const MAX_LAYERS = 6

/** A layer with every field filled in and every value in range. */
export type FullLayer = Required<Layer>

const SHAPES: readonly string[] = [...MOTIFS, ...STRUCTURES]
const LAYOUTS: readonly string[] = ['grid', 'brick', 'scatter']

export function isShape(value: unknown): value is Shape {
  return typeof value === 'string' && SHAPES.includes(value)
}

export function isMotif(shape: Shape): shape is Motif {
  return (MOTIFS as readonly string[]).includes(shape)
}

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const FUNC = /^(?:rgb|hsl)a?\(\s*[-+0-9.%\s,/a-z]{1,60}\)$/i
const NAME = /^[a-z]{3,24}$/i

/** Only colours that cannot break out of the SVG they are written into. */
export function isColor(value: unknown): value is string {
  return typeof value === 'string' && (HEX.test(value) || FUNC.test(value) || NAME.test(value))
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback
  return Math.min(max, Math.max(min, n))
}

/** Default values per shape; what is not set in a layer comes from here. */
export function defaults(shape: Shape): FullLayer {
  const motif = isMotif(shape)
  const base: FullLayer = {
    shape,
    cell: 24,
    size: 0.3,
    stroke: motif ? 0 : 1.5,
    color: '#ffffff',
    opacity: 0.12,
    angle: 0,
    spin: 0,
    layout: 'grid',
    count: 1,
    jitter: 0,
  }
  switch (shape) {
    case 'ring':
      return { ...base, stroke: 1.5 }
    case 'plus':
    case 'cross':
      return { ...base, stroke: 1.6, size: 0.4 }
    case 'wave':
      return { ...base, cell: 48, size: 0.4 }
    case 'zigzag':
      return { ...base, cell: 16, size: 0.4 }
    case 'scales':
      return { ...base, cell: 20 }
    case 'checker':
      return { ...base, cell: 36, stroke: 0, opacity: 0.05 }
    case 'hexgrid':
      return { ...base, cell: 30 }
    case 'trigrid':
      return { ...base, cell: 28 }
    case 'truchet':
    case 'maze':
      return { ...base, cell: 96, count: 4 }
    case 'target':
      return { ...base, cell: 48, size: 0.9, count: 3 }
    case 'lines':
      return { ...base, cell: 16 }
    case 'grid':
      return { ...base, cell: 32 }
    default:
      return base
  }
}

/** Fills in defaults and keeps every value in a safe range. Unknown shapes become dots. */
export function normalizeLayer(layer: Partial<Layer> | null | undefined): FullLayer {
  const raw = (layer ?? {}) as Record<string, unknown>
  const shape: Shape = isShape(raw.shape) ? raw.shape : 'dot'
  const d = defaults(shape)
  return {
    shape,
    cell: num(raw.cell, d.cell, 4, 400),
    size: num(raw.size, d.size, 0.02, 1.5),
    stroke: num(raw.stroke, d.stroke, 0, 40),
    color: isColor(raw.color) ? raw.color : d.color,
    opacity: num(raw.opacity, d.opacity, 0, 1),
    angle: ((num(raw.angle, d.angle, -3600, 3600) % 360) + 360) % 360,
    spin: num(raw.spin, d.spin, -3600, 3600) % 360,
    layout: typeof raw.layout === 'string' && LAYOUTS.includes(raw.layout) ? (raw.layout as Layout) : d.layout,
    count: Math.round(num(raw.count, d.count, 1, 40)),
    jitter: num(raw.jitter, d.jitter, 0, 1),
  }
}

export function normalize(pattern: Partial<Pattern> | null | undefined): { layers: FullLayer[]; seed: number } {
  const layers = Array.isArray(pattern?.layers) ? pattern.layers.slice(0, MAX_LAYERS).map(normalizeLayer) : []
  const seed = typeof pattern?.seed === 'number' && Number.isFinite(pattern.seed) ? Math.floor(Math.abs(pattern.seed)) % 2 ** 32 : 1
  return { layers, seed }
}

/** Drops every value that equals its default, for short stored strings. */
export function compactLayer(layer: Layer): Layer {
  const full = normalizeLayer(layer)
  const d = defaults(full.shape)
  const out: Record<string, unknown> = { shape: full.shape }
  for (const key of Object.keys(full) as (keyof FullLayer)[]) {
    if (key !== 'shape' && full[key] !== d[key]) out[key] = full[key]
  }
  return out as unknown as Layer
}
