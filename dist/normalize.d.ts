import { type Layer, type Motif, type Pattern, type Shape } from './types.js';
export declare const MAX_LAYERS = 6;
/** A layer with every field filled in and every value in range. */
export type FullLayer = Required<Layer>;
export declare function isShape(value: unknown): value is Shape;
export declare function isMotif(shape: Shape): shape is Motif;
/** Only colours that cannot break out of the SVG they are written into. */
export declare function isColor(value: unknown): value is string;
/** Default values per shape; what is not set in a layer comes from here. */
export declare function defaults(shape: Shape): FullLayer;
/** Fills in defaults and keeps every value in a safe range. Unknown shapes become dots. */
export declare function normalizeLayer(layer: Partial<Layer> | null | undefined): FullLayer;
export declare function normalize(pattern: Partial<Pattern> | null | undefined): {
    layers: FullLayer[];
    seed: number;
};
/** Drops every value that equals its default, for short stored strings. */
export declare function compactLayer(layer: Layer): Layer;
