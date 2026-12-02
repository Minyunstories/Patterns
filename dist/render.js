import { isMotif, normalize, normalizeLayer } from './normalize.js';
import { mix, random } from './random.js';
const r3 = (n) => String(Math.round(n * 1000) / 1000);
// ---------------------------------------------------------------------------
// Motifs
function polygon(sides, radius, start = -90) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
        const a = ((start + (360 / sides) * i) * Math.PI) / 180;
        pts.push(`${r3(Math.cos(a) * radius)},${r3(Math.sin(a) * radius)}`);
    }
    return pts.join(' ');
}
function star(radius) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const a = ((-90 + 36 * i) * Math.PI) / 180;
        const rr = i % 2 ? radius * 0.45 : radius;
        pts.push(`${r3(Math.cos(a) * rr)},${r3(Math.sin(a) * rr)}`);
    }
    return pts.join(' ');
}
/** The motif drawn around (0, 0) with radius `r`; `paint` holds fill and stroke. */
function motifSvg(layer, r, paint, linePaint) {
    switch (layer.shape) {
        case 'dot':
            return `<circle r='${r3(r)}' ${paint}/>`;
        case 'ring':
            return `<circle r='${r3(r)}' ${linePaint}/>`;
        case 'square':
            return `<rect x='${r3(-r * 0.8)}' y='${r3(-r * 0.8)}' width='${r3(r * 1.6)}' height='${r3(r * 1.6)}' ${paint}/>`;
        case 'diamond':
            return `<polygon points='${polygon(4, r)}' ${paint}/>`;
        case 'triangle':
            return `<polygon points='${polygon(3, r)}' ${paint}/>`;
        case 'hexagon':
            return `<polygon points='${polygon(6, r, 0)}' ${paint}/>`;
        case 'star':
            return `<polygon points='${star(r)}' ${paint}/>`;
        case 'plus':
            return `<path d='M0 ${r3(-r)}V${r3(r)}M${r3(-r)} 0H${r3(r)}' ${linePaint} stroke-linecap='round'/>`;
        case 'cross': {
            const q = r * Math.SQRT1_2;
            return `<path d='M${r3(-q)} ${r3(-q)}L${r3(q)} ${r3(q)}M${r3(q)} ${r3(-q)}L${r3(-q)} ${r3(q)}' ${linePaint} stroke-linecap='round'/>`;
        }
        case 'heart': {
            const s = r / 16;
            return `<path transform='scale(${r3(s)})' d='M0 14C-6 9-16 3-16-5A8 8 0 0 1 0-9A8 8 0 0 1 16-5C16 3 6 9 0 14Z' ${paint}/>`;
        }
        case 'drop': {
            const s = r / 16;
            return `<path transform='scale(${r3(s)})' d='M0-16C6-6 11-1 11 5A11 11 0 0 1-11 5C-11-1-6-6 0-16Z' ${paint}/>`;
        }
        default:
            return '';
    }
}
function motifCell(layer, rand) {
    const w = layer.cell;
    const h = layer.layout === 'brick' ? w * 2 : w;
    const filled = layer.stroke === 0;
    const line = filled ? Math.max(1, layer.size * w * 0.12) : layer.stroke;
    const paint = filled ? `fill='${layer.color}'` : `fill='none' stroke='${layer.color}' stroke-width='${r3(layer.stroke)}'`;
    const linePaint = `fill='none' stroke='${layer.color}' stroke-width='${r3(line)}'`;
    const base = (layer.size * w) / 2;
    let spots;
    if (layer.layout === 'scatter') {
        // Spread evenly: one motif per field of a fine grid, at a random spot in it, so they do not clump.
        const g = Math.ceil(Math.sqrt(layer.count));
        const fields = Array.from({ length: g * g }, (_, i) => i);
        for (let i = fields.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1));
            [fields[i], fields[j]] = [fields[j], fields[i]];
        }
        spots = fields.slice(0, layer.count).map((f) => [((f % g) + 0.15 + rand() * 0.7) * (w / g), (Math.floor(f / g) + 0.15 + rand() * 0.7) * (h / g)]);
    }
    else if (layer.layout === 'brick') {
        spots = [
            [w / 2, h / 4],
            [0, (h * 3) / 4],
        ];
    }
    else {
        spots = [[w / 2, h / 2]];
    }
    // Scatter always varies a little, so it does not look like a grid.
    const jitter = layer.layout === 'scatter' ? Math.max(layer.jitter, 0.15) : layer.jitter;
    const pieces = spots.map(([sx, sy]) => {
        const j = () => (rand() * 2 - 1) * jitter;
        const x = sx + (layer.layout === 'scatter' ? 0 : j() * w * 0.35);
        const y = sy + (layer.layout === 'scatter' ? 0 : j() * h * 0.35);
        const r = base * (1 - Math.abs(j()) * 0.6);
        const turn = layer.spin + j() * 180;
        const body = motifSvg(layer, r, paint, linePaint);
        const t = `translate(${r3(x)} ${r3(y)})${turn ? ` rotate(${r3(turn)})` : ''}`;
        return { x, y, reach: r * 1.2 + line, svg: `<g transform='${t}'>${body}</g>` };
    });
    return { w, h, pieces };
}
// ---------------------------------------------------------------------------
// Structures
function structureCell(layer, rand) {
    const w = layer.cell;
    const sw = r3(Math.max(layer.stroke, 0.1));
    const stroke = `fill='none' stroke='${layer.color}' stroke-width='${sw}'`;
    const whole = (w, h, svg, reach = layer.stroke) => ({
        w,
        h,
        pieces: [{ x: w / 2, y: h / 2, reach: Math.max(w, h) / 2 + reach, svg }],
    });
    switch (layer.shape) {
        case 'lines':
            return whole(w, w, `<path d='M-1 ${r3(w / 2)}H${r3(w + 1)}' ${stroke}/>`);
        case 'grid':
            return whole(w, w, `<path d='M0 0H${r3(w)}M0 0V${r3(w)}' ${stroke}/>`);
        case 'wave': {
            const h = w / 2;
            const a = layer.size * h;
            return whole(w, h, `<path d='M0 ${r3(h / 2)}Q${r3(w / 4)} ${r3(h / 2 - a * 2)} ${r3(w / 2)} ${r3(h / 2)}T${r3(w)} ${r3(h / 2)}' ${stroke}/>`, a * 2 + layer.stroke);
        }
        case 'zigzag': {
            const h = w / 2;
            const a = layer.size * h;
            return whole(w, h, `<path d='M0 ${r3(h / 2 + a)}L${r3(w / 2)} ${r3(h / 2 - a)}L${r3(w)} ${r3(h / 2 + a)}' ${stroke} stroke-linejoin='round'/>`, a + layer.stroke);
        }
        case 'scales': {
            const r = w / 2;
            return whole(w, w, `<path d='M0 ${r3(r)}a${r3(r)} ${r3(r)} 0 0 1 ${r3(w)} 0M${r3(-r)} ${r3(w)}a${r3(r)} ${r3(r)} 0 0 1 ${r3(w)} 0M${r3(r)} ${r3(w)}a${r3(r)} ${r3(r)} 0 0 1 ${r3(w)} 0' ${stroke}/>`);
        }
        case 'checker': {
            const s = r3(w / 2);
            return whole(w, w, `<path d='M0 0H${s}V${s}H0ZM${s} ${s}H${r3(w)}V${r3(w)}H${s}Z' fill='${layer.color}'/>`, 0);
        }
        case 'hexgrid': {
            const s = w / 3;
            const h = s * Math.sqrt(3);
            const m = h / 2;
            return whole(w, h, `<path d='M0 0H${r3(s)}L${r3(1.5 * s)} ${r3(m)}H${r3(2.5 * s)}L${r3(w)} 0M${r3(1.5 * s)} ${r3(m)}L${r3(s)} ${r3(h)}M${r3(2.5 * s)} ${r3(m)}L${r3(w)} ${r3(h)}' ${stroke} stroke-linejoin='round'/>`);
        }
        case 'trigrid': {
            const h = w * Math.sqrt(3);
            return whole(w, h, `<path d='M0 0H${r3(w)}M0 ${r3(h / 2)}H${r3(w)}M0 0L${r3(w)} ${r3(h)}M${r3(w)} 0L0 ${r3(h)}' ${stroke}/>`);
        }
        case 'truchet':
        case 'maze': {
            const n = layer.count;
            const t = w / n;
            const half = t / 2;
            let d = '';
            for (let row = 0; row < n; row++) {
                for (let col = 0; col < n; col++) {
                    const x = col * t;
                    const y = row * t;
                    const flip = rand() < 0.5;
                    if (layer.shape === 'maze') {
                        d += flip ? `M${r3(x)} ${r3(y)}l${r3(t)} ${r3(t)}` : `M${r3(x + t)} ${r3(y)}l${r3(-t)} ${r3(t)}`;
                    }
                    else if (flip) {
                        d += `M${r3(x + half)} ${r3(y)}A${r3(half)} ${r3(half)} 0 0 1 ${r3(x)} ${r3(y + half)}`;
                        d += `M${r3(x + t)} ${r3(y + half)}A${r3(half)} ${r3(half)} 0 0 0 ${r3(x + half)} ${r3(y + t)}`;
                    }
                    else {
                        d += `M${r3(x + half)} ${r3(y)}A${r3(half)} ${r3(half)} 0 0 0 ${r3(x + t)} ${r3(y + half)}`;
                        d += `M${r3(x)} ${r3(y + half)}A${r3(half)} ${r3(half)} 0 0 1 ${r3(x + half)} ${r3(y + t)}`;
                    }
                }
            }
            return whole(w, w, `<path d='${d}' ${stroke} stroke-linecap='round'/>`);
        }
        case 'target': {
            const max = (layer.size * w) / 2;
            let svg = '';
            for (let i = 1; i <= layer.count; i++)
                svg += `<circle cx='${r3(w / 2)}' cy='${r3(w / 2)}' r='${r3((max * i) / layer.count)}'/>`;
            return { w, h: w, pieces: [{ x: w / 2, y: w / 2, reach: max + layer.stroke, svg: `<g ${stroke}>${svg}</g>` }] };
        }
        default:
            return { w, h: w, pieces: [] };
    }
}
// ---------------------------------------------------------------------------
// Tiling
/** Repeats every piece that reaches over an edge on the other side, so the cell joins seamlessly. */
function wrap(cell) {
    let out = '';
    for (const p of cell.pieces) {
        for (const dy of [-cell.h, 0, cell.h]) {
            for (const dx of [-cell.w, 0, cell.w]) {
                const x = p.x + dx;
                const y = p.y + dy;
                if (x + p.reach < 0 || x - p.reach > cell.w || y + p.reach < 0 || y - p.reach > cell.h)
                    continue;
                out += dx || dy ? `<g transform='translate(${r3(dx)} ${r3(dy)})'>${p.svg}</g>` : p.svg;
            }
        }
    }
    return out;
}
/** Primitive integer directions (a, b) with |a|, |b| ≤ 4: turning by atan2(b, a) keeps a square lattice tileable. */
const DIRECTIONS = [];
const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x));
for (let a = -4; a <= 4; a++) {
    for (let b = -4; b <= 4; b++) {
        if ((a || b) && gcd(a, b) === 1)
            DIRECTIONS.push({ a, b, deg: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 });
    }
}
/**
 * The angle a layer is actually drawn at. A cell of w × h only tiles after turning when one side is a
 * whole multiple of the other (or for quarter turns), so every other angle moves to the nearest one that does.
 * `side` is the square tile the turned cell repeats in.
 */
export function tileAngle(angle, w, h) {
    const u = Math.min(w, h);
    const k = Math.max(w, h) / u;
    const integral = Math.abs(k - Math.round(k)) < 1e-9;
    if (!integral) {
        const deg = (Math.round(angle / 90) * 90) % 360;
        return { deg, side: 0, quarter: true };
    }
    let best = DIRECTIONS[0];
    let bestDiff = Infinity;
    for (const d of DIRECTIONS) {
        const diff = Math.min(Math.abs(d.deg - angle), 360 - Math.abs(d.deg - angle));
        if (diff < bestDiff - 1e-9 || (Math.abs(diff - bestDiff) < 1e-9 && Math.hypot(d.a, d.b) < Math.hypot(best.a, best.b))) {
            best = d;
            bestDiff = diff;
        }
    }
    const quarter = best.a === 0 || best.b === 0;
    const deg = Math.round(best.deg * 1e6) / 1e6;
    return { deg, side: quarter ? 0 : Math.round(k) * Math.hypot(best.a, best.b) * u, quarter };
}
/** One layer as an SVG `<pattern>` with the given id, and the size it repeats at. */
export function layerTile(input, seed, id) {
    const layer = normalizeLayer(input);
    const rand = random(seed);
    const probe = isMotif(layer.shape) ? motifCell(layer, random(seed)) : structureCell(layer, random(seed));
    const { deg, side: exact, quarter } = tileAngle(layer.angle, probe.w, probe.h);
    let cell = probe;
    let width = probe.w;
    let height = probe.h;
    if (deg && !quarter) {
        // Whole-pixel tiles avoid hairline seams: scale the cell a touch so the tile side is an integer.
        const side = Math.max(1, Math.round(exact));
        const scaled = { ...layer, cell: (layer.cell * side) / exact };
        cell = isMotif(layer.shape) ? motifCell(scaled, rand) : structureCell(scaled, rand);
        width = height = side;
    }
    else {
        cell = isMotif(layer.shape) ? motifCell(layer, rand) : structureCell(layer, rand);
        if (deg === 90 || deg === 270) {
            width = cell.h;
            height = cell.w;
        }
    }
    const transform = deg ? ` patternTransform='rotate(${r3(deg)})'` : '';
    const def = `<pattern id='${id}' patternUnits='userSpaceOnUse' width='${r3(cell.w)}' height='${r3(cell.h)}'${transform}>` +
        `<g opacity='${r3(layer.opacity)}'>${wrap(cell)}</g></pattern>`;
    return { def, width: Math.round(width * 1000) / 1000, height: Math.round(height * 1000) / 1000 };
}
/** The angle a layer is really drawn at, after moving it to one that tiles seamlessly. */
export function drawnAngle(input) {
    const layer = normalizeLayer(input);
    const probe = isMotif(layer.shape) ? motifCell(layer, random(1)) : structureCell(layer, random(1));
    return tileAngle(layer.angle, probe.w, probe.h).deg;
}
function layerSeed(seed, index) {
    return mix(seed, index + 1);
}
/** One layer as a standalone, seamlessly repeating SVG. */
export function layerSvg(layer, seed = 1, index = 0) {
    const tile = layerTile(layer, layerSeed(seed, index), 'p');
    const w = r3(tile.width);
    const h = r3(tile.height);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs>${tile.def}</defs><rect width='100%' height='100%' fill='url(#p)'/></svg>`;
    return { svg, width: tile.width, height: tile.height };
}
/** An SVG as `url("data:…")` for CSS, encoded as little as possible. */
export function svgUrl(svg) {
    const body = svg.replace(/"/g, "'").replace(/[\r\n%#<>?[\\\]^`{|}]/g, encodeURIComponent);
    return `url("data:image/svg+xml,${body}")`;
}
const cache = new Map();
/** The pattern as CSS background layers. Results are cached, so calling this on every render is cheap. */
export function toCss(pattern) {
    const { layers, seed } = normalize(pattern);
    const key = JSON.stringify([layers, seed]);
    const hit = cache.get(key);
    if (hit)
        return hit;
    // The last layer in the list is drawn on top, so it comes first in CSS.
    const css = layers
        .map((layer, i) => {
        const { svg, width, height } = layerSvg(layer, seed, i);
        return { image: svgUrl(svg), size: `${r3(width)}px ${r3(height)}px` };
    })
        .reverse();
    const result = {
        backgroundImage: css.map((l) => l.image).join(', '),
        backgroundSize: css.map((l) => l.size).join(', '),
        layers: css,
    };
    if (cache.size > 300)
        cache.clear();
    cache.set(key, result);
    return result;
}
/**
 * The whole pattern as one SVG picture of the given size, e.g. to download or to use as an image.
 * `background` fills the picture first when given.
 */
export function toSvg(pattern, width, height, background) {
    const { layers, seed } = normalize(pattern);
    const tiles = layers.map((layer, i) => layerTile(layer, layerSeed(seed, i), `m${i}`));
    const bg = background && normalizeLayer({ shape: 'dot', color: background }).color === background ? `<rect width='100%' height='100%' fill='${background}'/>` : '';
    return (`<svg xmlns='http://www.w3.org/2000/svg' width='${r3(width)}' height='${r3(height)}' viewBox='0 0 ${r3(width)} ${r3(height)}'>` +
        `<defs>${tiles.map((t) => t.def).join('')}</defs>${bg}` +
        tiles.map((_, i) => `<rect width='100%' height='100%' fill='url(#m${i})'/>`).join('') +
        `</svg>`);
}
