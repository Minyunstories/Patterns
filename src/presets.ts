import type { Layer, Pattern } from './types.js'

export interface Preset {
  id: string
  name: string
  pattern: Pattern
}

const p = (id: string, name: string, layers: Layer[], seed?: number): Preset => ({ id, name, pattern: seed === undefined ? { layers } : { layers, seed } })

/** A gallery to start from. Every preset is white and faint, for laying over a coloured background. */
export const PRESETS: Preset[] = [
  p('punkte', 'Punkte', [{ shape: 'dot', cell: 18, size: 0.18, opacity: 0.14 }]),
  p('raster', 'Raster', [{ shape: 'grid', cell: 32, stroke: 1.2, opacity: 0.08 }]),
  p('streifen', 'Streifen', [{ shape: 'lines', cell: 22, stroke: 10, opacity: 0.065, angle: 135 }]),
  p('rauten', 'Rauten', [
    { shape: 'lines', cell: 13, stroke: 1, opacity: 0.12, angle: 45 },
    { shape: 'lines', cell: 13, stroke: 1, opacity: 0.12, angle: 135 },
  ]),
  p('wellen', 'Wellen', [{ shape: 'wave', cell: 48, size: 0.21, stroke: 1.6, opacity: 0.1 }]),
  p('zickzack', 'Zickzack', [{ shape: 'zigzag', cell: 14, size: 0.43, stroke: 1.3, opacity: 0.16 }]),
  p('schuppen', 'Schuppen', [{ shape: 'scales', cell: 16, stroke: 1.2, opacity: 0.15 }]),
  p('karos', 'Karos', [{ shape: 'checker', cell: 36, opacity: 0.05 }]),
  p('waben', 'Waben', [{ shape: 'hexgrid', cell: 30, stroke: 1.2, opacity: 0.1 }]),
  p('dreiecke', 'Dreiecksnetz', [{ shape: 'trigrid', cell: 28, stroke: 1, opacity: 0.08 }]),
  p('truchet', 'Bögen', [{ shape: 'truchet', cell: 120, count: 5, stroke: 1.6, opacity: 0.12 }], 7),
  p('labyrinth', 'Labyrinth', [{ shape: 'maze', cell: 112, count: 7, stroke: 1.6, opacity: 0.1 }], 3),
  p('kreise', 'Zielscheiben', [{ shape: 'target', cell: 56, count: 3, size: 0.85, stroke: 1, opacity: 0.09, layout: 'grid' }]),
  p('sterne', 'Sternenhimmel', [
    { shape: 'star', cell: 160, layout: 'scatter', count: 9, size: 0.07, opacity: 0.18, jitter: 0.6 },
    { shape: 'dot', cell: 90, layout: 'scatter', count: 14, size: 0.03, opacity: 0.22, jitter: 0.5 },
  ], 11),
  p('konfetti', 'Konfetti', [
    { shape: 'triangle', cell: 140, layout: 'scatter', count: 7, size: 0.09, opacity: 0.14, jitter: 1 },
    { shape: 'square', cell: 120, layout: 'scatter', count: 6, size: 0.07, opacity: 0.12, jitter: 1 },
    { shape: 'ring', cell: 100, layout: 'scatter', count: 5, size: 0.08, stroke: 1.4, opacity: 0.14, jitter: 1 },
  ], 5),
  p('plus', 'Plus', [{ shape: 'plus', cell: 28, size: 0.36, stroke: 1.6, opacity: 0.13 }]),
  p('mosaik', 'Mosaik', [
    { shape: 'hexagon', cell: 26, layout: 'brick', size: 0.5, opacity: 0.07 },
    { shape: 'dot', cell: 26, layout: 'brick', size: 0.12, opacity: 0.12 },
  ]),
  p('herzen', 'Herzen', [{ shape: 'heart', cell: 34, layout: 'brick', size: 0.36, opacity: 0.1, spin: -12 }]),
  p('tropfen', 'Regen', [{ shape: 'drop', cell: 64, layout: 'scatter', count: 6, size: 0.12, opacity: 0.12, jitter: 0.4 }], 2),
  p('karo-diagonal', 'Rautenkaro', [{ shape: 'checker', cell: 24, opacity: 0.045, angle: 45 }]),
  p('feder', 'Feine Linien', [
    { shape: 'lines', cell: 8, stroke: 0.8, opacity: 0.06, angle: 0 },
    { shape: 'lines', cell: 40, stroke: 1.2, opacity: 0.08, angle: 90 },
  ]),
]

export function presetById(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id)
}

/** The gallery as a lookup for `resolve`. */
export const PRESET_PATTERNS: Record<string, Pattern> = Object.fromEntries(PRESETS.map((preset) => [preset.id, preset.pattern]))

/** A copy of the pattern with every layer in the given colour. */
export function tint(pattern: Pattern, color: string): Pattern {
  return { ...pattern, layers: pattern.layers.map((layer) => ({ ...layer, color })) }
}
