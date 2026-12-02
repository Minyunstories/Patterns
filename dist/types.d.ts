/** Motifs: single figures placed on a lattice (or scattered). */
export declare const MOTIFS: readonly ["dot", "ring", "square", "diamond", "triangle", "hexagon", "plus", "cross", "star", "heart", "drop"];
/** Structures: lines and tilings that fill the whole cell. */
export declare const STRUCTURES: readonly ["lines", "grid", "wave", "zigzag", "scales", "checker", "hexgrid", "trigrid", "truchet", "maze", "target"];
export type Motif = (typeof MOTIFS)[number];
export type Structure = (typeof STRUCTURES)[number];
export type Shape = Motif | Structure;
/** How motifs are arranged. Structures ignore it. */
export type Layout = 'grid' | 'brick' | 'scatter';
/** One layer of a pattern. Every field but `shape` is optional. */
export interface Layer {
    shape: Shape;
    /** Repeat distance in px (4–400). */
    cell?: number;
    /** Size of a motif relative to the cell (0.02–1.5). For structures: amplitude or line spacing where it applies. */
    size?: number;
    /** Line width in px. 0 draws motifs filled. Structures always draw lines (except checker). */
    stroke?: number;
    /** Colour: #rgb, #rrggbb, #rrggbbaa, rgb()/rgba()/hsl()/hsla() or a CSS colour name. */
    color?: string;
    /** 0–1 */
    opacity?: number;
    /** Turns the whole layer, in degrees. Snapped to the nearest angle that still tiles seamlessly. */
    angle?: number;
    /** Turns each motif, in degrees. */
    spin?: number;
    layout?: Layout;
    /** Scatter: motifs per cell. Truchet/maze: tiles per side. Target: rings. */
    count?: number;
    /** 0–1: random variation of position, size and turn. */
    jitter?: number;
}
export interface Pattern {
    layers: Layer[];
    /** Seed for everything random, so a pattern looks the same everywhere. */
    seed?: number;
}
/** One CSS background layer. */
export interface CssLayer {
    image: string;
    size: string;
}
export interface CssBackground {
    /** Comma separated, ready for `background-image`. Empty string when there is nothing to draw. */
    backgroundImage: string;
    /** Comma separated, ready for `background-size`. */
    backgroundSize: string;
    /** The same, one entry per layer, for combining with own layers. Top layer first. */
    layers: CssLayer[];
}
