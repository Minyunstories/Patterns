import type { Pattern } from './types.js';
/**
 * A pattern as a short JSON string for saving and syncing. Defaults are left out, so a
 * stored pattern picks up nothing unexpected and stays small.
 */
export declare function encode(pattern: Pattern): string;
/** The pattern of an `encode`d string, checked and cleaned; null when it is not one. */
export declare function decode(text: string | null | undefined): Pattern | null;
/** True for a string that `decode` turns into a pattern. */
export declare function isEncoded(text: unknown): text is string;
/**
 * What an app stores, turned into a pattern: a name from `named` (e.g. the app's old pattern
 * ids or the gallery) or an encoded pattern. Undefined for nothing or an unknown name.
 */
export declare function resolve(value: string | Pattern | null | undefined, named?: Record<string, Pattern>): Pattern | undefined;
