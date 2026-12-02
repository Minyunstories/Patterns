import { MOTIFS, STRUCTURES } from './types.js';
export const MAX_LAYERS = 6;
const SHAPES = [...MOTIFS, ...STRUCTURES];
const LAYOUTS = ['grid', 'brick', 'scatter'];
export function isShape(value) {
    return typeof value === 'string' && SHAPES.includes(value);
}
export function isMotif(shape) {
    return MOTIFS.includes(shape);
}
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC = /^(?:rgb|hsl)a?\(\s*[-+0-9.%\s,/a-z]{1,60}\)$/i;
const NAME = /^[a-z]{3,24}$/i;
/** Only colours that cannot break out of the SVG they are written into. */
export function isColor(value) {
    return typeof value === 'string' && (HEX.test(value) || FUNC.test(value) || NAME.test(value));
}
function num(value, fallback, min, max) {
    const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    return Math.min(max, Math.max(min, n));
}
/** Default values per shape; what is not set in a layer comes from here. */
export function defaults(shape) {
    const motif = isMotif(shape);
    const base = {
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
    };
    switch (shape) {
        case 'ring':
            return { ...base, stroke: 1.5 };
        case 'plus':
        case 'cross':
            return { ...base, stroke: 1.6, size: 0.4 };
        case 'wave':
            return { ...base, cell: 48, size: 0.4 };
        case 'zigzag':
            return { ...base, cell: 16, size: 0.4 };
        case 'scales':
            return { ...base, cell: 20 };
        case 'checker':
            return { ...base, cell: 36, stroke: 0, opacity: 0.05 };
        case 'hexgrid':
            return { ...base, cell: 30 };
        case 'trigrid':
            return { ...base, cell: 28 };
        case 'truchet':
        case 'maze':
            return { ...base, cell: 96, count: 4 };
        case 'target':
            return { ...base, cell: 48, size: 0.9, count: 3 };
        case 'lines':
            return { ...base, cell: 16 };
        case 'grid':
            return { ...base, cell: 32 };
        default:
            return base;
    }
}
/** Fills in defaults and keeps every value in a safe range. Unknown shapes become dots. */
export function normalizeLayer(layer) {
    const raw = (layer ?? {});
    const shape = isShape(raw.shape) ? raw.shape : 'dot';
    const d = defaults(shape);
    return {
        shape,
        cell: num(raw.cell, d.cell, 4, 400),
        size: num(raw.size, d.size, 0.02, 1.5),
        stroke: num(raw.stroke, d.stroke, 0, 40),
        color: isColor(raw.color) ? raw.color : d.color,
        opacity: num(raw.opacity, d.opacity, 0, 1),
        angle: ((num(raw.angle, d.angle, -3600, 3600) % 360) + 360) % 360,
        spin: num(raw.spin, d.spin, -3600, 3600) % 360,
        layout: typeof raw.layout === 'string' && LAYOUTS.includes(raw.layout) ? raw.layout : d.layout,
        count: Math.round(num(raw.count, d.count, 1, 40)),
        jitter: num(raw.jitter, d.jitter, 0, 1),
    };
}
export function normalize(pattern) {
    const layers = Array.isArray(pattern?.layers) ? pattern.layers.slice(0, MAX_LAYERS).map(normalizeLayer) : [];
    const seed = typeof pattern?.seed === 'number' && Number.isFinite(pattern.seed) ? Math.floor(Math.abs(pattern.seed)) % 2 ** 32 : 1;
    return { layers, seed };
}
/** Drops every value that equals its default, for short stored strings. */
export function compactLayer(layer) {
    const full = normalizeLayer(layer);
    const d = defaults(full.shape);
    const out = { shape: full.shape };
    for (const key of Object.keys(full)) {
        if (key !== 'shape' && full[key] !== d[key])
            out[key] = full[key];
    }
    return out;
}
