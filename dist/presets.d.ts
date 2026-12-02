import type { Pattern } from './types.js';
export interface Preset {
    id: string;
    name: string;
    pattern: Pattern;
}
/** A gallery to start from. Every preset is white and faint, for laying over a coloured background. */
export declare const PRESETS: Preset[];
export declare function presetById(id: string): Preset | undefined;
/** The gallery as a lookup for `resolve`. */
export declare const PRESET_PATTERNS: Record<string, Pattern>;
/** A copy of the pattern with every layer in the given colour. */
export declare function tint(pattern: Pattern, color: string): Pattern;
