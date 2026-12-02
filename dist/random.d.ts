/** Small, fast, seedable random numbers (mulberry32). Returns values in [0, 1). */
export declare function random(seed: number): () => number;
/** Mixes two numbers into a new seed. */
export declare function mix(a: number, b: number): number;
