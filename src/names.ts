import type { Layout, Shape } from './types.js'

/** German names for the editor and for apps that offer their own controls. */
export const SHAPE_NAMES: Record<Shape, string> = {
  dot: 'Punkt',
  ring: 'Ring',
  square: 'Quadrat',
  diamond: 'Raute',
  triangle: 'Dreieck',
  hexagon: 'Sechseck',
  plus: 'Plus',
  cross: 'Kreuz',
  star: 'Stern',
  heart: 'Herz',
  drop: 'Tropfen',
  lines: 'Linien',
  grid: 'Raster',
  wave: 'Welle',
  zigzag: 'Zickzack',
  scales: 'Schuppen',
  checker: 'Schachbrett',
  hexgrid: 'Waben',
  trigrid: 'Dreiecksnetz',
  truchet: 'Bögen',
  maze: 'Labyrinth',
  target: 'Zielscheibe',
}

export const LAYOUT_NAMES: Record<Layout, string> = {
  grid: 'Raster',
  brick: 'Versetzt',
  scatter: 'Verstreut',
}
