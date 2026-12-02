import type { CssBackground, Layer, Pattern } from './types.js';
/**
 * The angle a layer is actually drawn at. A cell of w × h only tiles after turning when one side is a
 * whole multiple of the other (or for quarter turns), so every other angle moves to the nearest one that does.
 * `side` is the square tile the turned cell repeats in.
 */
export declare function tileAngle(angle: number, w: number, h: number): {
    deg: number;
    side: number;
    quarter: boolean;
};
export interface Tile {
    /** `<pattern>` element for `<defs>`. */
    def: string;
    width: number;
    height: number;
}
/** One layer as an SVG `<pattern>` with the given id, and the size it repeats at. */
export declare function layerTile(input: Layer, seed: number, id: string): Tile;
/** The angle a layer is really drawn at, after moving it to one that tiles seamlessly. */
export declare function drawnAngle(input: Layer): number;
/** One layer as a standalone, seamlessly repeating SVG. */
export declare function layerSvg(layer: Layer, seed?: number, index?: number): {
    svg: string;
    width: number;
    height: number;
};
/** An SVG as `url("data:…")` for CSS, encoded as little as possible. */
export declare function svgUrl(svg: string): string;
/** The pattern as CSS background layers. Results are cached, so calling this on every render is cheap. */
export declare function toCss(pattern: Pattern | null | undefined): CssBackground;
/**
 * The whole pattern as one SVG picture of the given size, e.g. to download or to use as an image.
 * `background` fills the picture first when given.
 */
export declare function toSvg(pattern: Pattern | null | undefined, width: number, height: number, background?: string): string;
