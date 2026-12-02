import { useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { encode } from '../codec.js'
import { LAYOUT_NAMES, SHAPE_NAMES } from '../names.js'
import { MAX_LAYERS, defaults, isColor, isMotif, normalizeLayer } from '../normalize.js'
import { PRESETS, type Preset } from '../presets.js'
import { drawnAngle, toCss } from '../render.js'
import { MOTIFS, STRUCTURES, type Layer, type Layout, type Pattern, type Shape } from '../types.js'

/** Background style for an element: optional colour below the pattern. */
export function patternStyle(pattern: Pattern | null | undefined, color?: string): CSSProperties {
  const css = toCss(pattern)
  return {
    backgroundColor: color,
    backgroundImage: css.backgroundImage || undefined,
    backgroundSize: css.backgroundSize || undefined,
  }
}

/** A box showing a pattern, e.g. as a choice in a list. */
export function PatternSwatch({ pattern, color, className, style, children }: { pattern?: Pattern | null; color?: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <span className={className} style={{ display: 'inline-block', ...patternStyle(pattern, color), ...style }}>
      {children}
    </span>
  )
}

const STYLE = `
.pt-editor{--pt-fg:var(--pattern-editor-fg,#e8ecf2);--pt-muted:var(--pattern-editor-muted,#9aa5b5);--pt-line:var(--pattern-editor-line,rgba(255,255,255,.14));--pt-field:var(--pattern-editor-field,rgba(255,255,255,.06));--pt-accent:var(--pattern-editor-accent,#a594ff);color:var(--pt-fg);display:grid;gap:12px;font:inherit;font-size:14px;min-width:0}
.pt-editor *{box-sizing:border-box}
.pt-preview{height:140px;border-radius:10px;border:1px solid var(--pt-line)}
.pt-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.pt-label{color:var(--pt-muted);font-size:12px;margin:0}
.pt-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
.pt-editor.pt-editor button.pt-preset{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:3px;justify-items:stretch;font-size:11px;color:var(--pt-muted);text-align:center;min-width:0}
.pt-editor.pt-editor button.pt-preset>span:first-child{height:40px;border-radius:7px;border:1px solid var(--pt-line)}
.pt-editor.pt-editor button.pt-preset:hover:not(:disabled){background:none;color:var(--pt-fg)}
.pt-editor.pt-editor button.pt-preset:focus-visible>span:first-child,.pt-editor.pt-editor button.pt-preset[aria-pressed=true]>span:first-child{outline:2px solid var(--pt-accent);outline-offset:1px}
.pt-editor.pt-editor button.pt-preset[aria-pressed=true]{color:var(--pt-fg)}
.pt-editor.pt-editor button.pt-tab,.pt-editor.pt-editor button.pt-btn{all:unset;box-sizing:border-box;cursor:pointer;padding:5px 10px;border-radius:7px;background:var(--pt-field);border:1px solid var(--pt-line);font-size:13px;line-height:1.2;color:var(--pt-fg)}
.pt-editor.pt-editor button.pt-tab:hover:not(:disabled),.pt-editor.pt-editor button.pt-btn:hover:not(:disabled){background:var(--pt-field);border-color:var(--pt-accent)}
.pt-editor.pt-editor button.pt-tab[aria-pressed=true]{border-color:var(--pt-accent);background:color-mix(in srgb,var(--pt-accent) 22%,transparent)}
.pt-editor.pt-editor button.pt-tab:focus-visible,.pt-editor.pt-editor button.pt-btn:focus-visible{outline:2px solid var(--pt-accent)}
.pt-editor.pt-editor button.pt-btn:disabled{opacity:.4;cursor:default}
.pt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px 14px}
.pt-field{display:grid;gap:4px;min-width:0}
.pt-field>span{display:flex;justify-content:space-between;color:var(--pt-muted);font-size:12px}
.pt-editor .pt-field select,.pt-editor .pt-field input[type=text]{min-height:0;font:inherit;color:var(--pt-fg);background:var(--pt-field);border:1px solid var(--pt-line);border-radius:7px;padding:5px 8px;min-width:0}
.pt-field select option{background:#1b2230;color:#e8ecf2}
.pt-field input[type=range]{width:100%;accent-color:var(--pt-accent)}
.pt-color{display:flex;gap:6px}
.pt-color input[type=color]{width:34px;height:30px;padding:0;border:1px solid var(--pt-line);border-radius:7px;background:none}
.pt-color input[type=text]{flex:1}
`

function useStyleOnce() {
  if (typeof document !== 'undefined' && !document.getElementById('pt-editor-style')) {
    const el = document.createElement('style')
    el.id = 'pt-editor-style'
    el.textContent = STYLE
    document.head.appendChild(el)
  }
}

function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show?: string }) {
  return (
    <label className="pt-field">
      <span>
        {label}
        <b style={{ fontWeight: 500 }}>{show ?? value}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

/** #rrggbb for the colour picker; other colour forms fall back to white there (the text field keeps them). */
function pickerValue(color: string): string {
  if (/^#[0-9a-f]{6}$/i.test(color)) return color
  if (/^#[0-9a-f]{3}$/i.test(color)) return '#' + [...color.slice(1)].map((c) => c + c).join('')
  if (color === 'white') return '#ffffff'
  if (color === 'black') return '#000000'
  return '#ffffff'
}

export interface PatternEditorProps {
  value: Pattern | null | undefined
  onChange: (pattern: Pattern | null) => void
  /** Colour under the pattern in the preview and the gallery, e.g. the board colour. */
  background?: string
  /** Gallery to offer. Defaults to the built-in presets; pass [] to hide it. */
  presets?: Preset[]
  /** Colour of new layers and presets. Defaults to white. */
  color?: string
  /** Show the big preview. Default true; turn off when the app shows the result elsewhere. */
  preview?: boolean
  /** Offer "Ohne Muster". Default true. */
  allowNone?: boolean
  className?: string
}

/**
 * A complete pattern editor: gallery, layers and every setting, with a live preview.
 * Theme it with the CSS variables --pattern-editor-fg, -muted, -line, -field and -accent.
 */
export function PatternEditor({ value, onChange, background = '#2c3e57', presets = PRESETS, color, preview = true, allowNone = true, className }: PatternEditorProps) {
  useStyleOnce()
  const id = useId()
  const layers = value?.layers ?? []
  const [picked, setPicked] = useState(0)
  const index = Math.min(picked, Math.max(0, layers.length - 1))
  const layer = layers[index] ? normalizeLayer(layers[index]) : null
  const tinted = useMemo(() => (color ? presets.map((p) => ({ ...p, pattern: { ...p.pattern, layers: p.pattern.layers.map((l) => ({ ...l, color })) } })) : presets), [presets, color])
  const current = value && value.layers?.length ? encode(value) : ''

  const setLayers = (next: Layer[]) => onChange(next.length ? { ...value, layers: next } : allowNone ? null : { ...value, layers: next })
  const update = (patch: Partial<Layer>) => {
    if (!layer) return
    const next = [...layers]
    next[index] = { ...layers[index], ...patch }
    setLayers(next)
  }
  const changeShape = (shape: Shape) => {
    // Keep colour and opacity; take the new shape's own proportions.
    const d = defaults(shape)
    const keep = layers[index] ?? {}
    const next = [...layers]
    next[index] = { shape, cell: d.cell, size: d.size, stroke: d.stroke, color: keep.color, opacity: keep.opacity, angle: keep.angle, layout: isMotif(shape) ? keep.layout : undefined }
    setLayers(next)
  }
  const addLayer = () => {
    setLayers([...layers, { shape: 'dot', color: color ?? layer?.color }])
    setPicked(layers.length)
  }
  const removeLayer = () => {
    setLayers(layers.filter((_, i) => i !== index))
    setPicked(Math.max(0, index - 1))
  }
  const moveLayer = (by: number) => {
    const to = index + by
    if (to < 0 || to >= layers.length) return
    const next = [...layers]
    ;[next[index], next[to]] = [next[to], next[index]]
    setLayers(next)
    setPicked(to)
  }

  const usesCount = layer && ((isMotif(layer.shape) && layer.layout === 'scatter') || ['truchet', 'maze', 'target'].includes(layer.shape))
  const usesSize = layer && (isMotif(layer.shape) || ['wave', 'zigzag', 'target'].includes(layer.shape))
  const usesStroke = layer && layer.shape !== 'checker'

  return (
    <div className={`pt-editor${className ? ` ${className}` : ''}`}>
      {preview && <div className="pt-preview" style={patternStyle(value, background)} aria-hidden="true" />}

      {tinted.length > 0 && (
        <div className="pt-field">
          <p className="pt-label">Vorlagen</p>
          <div className="pt-presets">
            {allowNone && (
              <button type="button" className="pt-preset" aria-pressed={!value || layers.length === 0} onClick={() => onChange(null)}>
                <span style={{ background }} />
                <span>Ohne</span>
              </button>
            )}
            {tinted.map((p) => (
              <button key={p.id} type="button" className="pt-preset" aria-pressed={current === encode(p.pattern)} onClick={() => (setPicked(0), onChange(p.pattern))}>
                <span style={patternStyle(p.pattern, background)} />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-field">
        <p className="pt-label">Ebenen (die letzte liegt oben)</p>
        <div className="pt-row">
          {layers.map((l, i) => (
            <button key={i} type="button" className="pt-tab" aria-pressed={i === index} onClick={() => setPicked(i)}>
              {i + 1}. {SHAPE_NAMES[normalizeLayer(l).shape]}
            </button>
          ))}
          <button type="button" className="pt-btn" onClick={addLayer} disabled={layers.length >= MAX_LAYERS}>
            + Ebene
          </button>
          {layer && (
            <>
              <button type="button" className="pt-btn" onClick={() => moveLayer(-1)} disabled={index === 0} aria-label="Ebene nach unten">
                ↓
              </button>
              <button type="button" className="pt-btn" onClick={() => moveLayer(1)} disabled={index === layers.length - 1} aria-label="Ebene nach oben">
                ↑
              </button>
              <button type="button" className="pt-btn" onClick={removeLayer}>
                Entfernen
              </button>
            </>
          )}
          {layers.length > 0 && (
            <button type="button" className="pt-btn" onClick={() => onChange({ ...value, layers, seed: Math.floor(Math.random() * 2 ** 31) })} title="Zufällige Teile neu verteilen">
              Neu würfeln
            </button>
          )}
        </div>
      </div>

      {layer && (
        <div className="pt-grid">
          <label className="pt-field">
            <span>Form</span>
            <select value={layer.shape} onChange={(e) => changeShape(e.target.value as Shape)}>
              <optgroup label="Figuren">
                {MOTIFS.map((s) => (
                  <option key={s} value={s}>
                    {SHAPE_NAMES[s]}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Flächen und Linien">
                {STRUCTURES.map((s) => (
                  <option key={s} value={s}>
                    {SHAPE_NAMES[s]}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          {isMotif(layer.shape) && (
            <label className="pt-field">
              <span>Anordnung</span>
              <select value={layer.layout} onChange={(e) => update({ layout: e.target.value as Layout })}>
                {(Object.keys(LAYOUT_NAMES) as Layout[]).map((l) => (
                  <option key={l} value={l}>
                    {LAYOUT_NAMES[l]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="pt-field">
            <span>
              <label htmlFor={`${id}-color`}>Farbe</label>
            </span>
            <div className="pt-color">
              <input type="color" aria-label="Farbe wählen" value={pickerValue(layer.color)} onChange={(e) => update({ color: e.target.value })} />
              <input id={`${id}-color`} type="text" defaultValue={layer.color} key={`${index}-${layer.color}`} onBlur={(e) => isColor(e.target.value.trim()) && update({ color: e.target.value.trim() })} />
            </div>
          </div>
          <Slider label="Deckkraft" value={layer.opacity} min={0} max={0.6} step={0.005} show={`${Math.round(layer.opacity * 100)} %`} onChange={(v) => update({ opacity: v })} />
          <Slider label="Abstand" value={layer.cell} min={4} max={240} step={1} show={`${Math.round(layer.cell)} px`} onChange={(v) => update({ cell: v })} />
          {usesSize && <Slider label="Größe" value={layer.size} min={0.02} max={1.5} step={0.01} show={`${Math.round(layer.size * 100)} %`} onChange={(v) => update({ size: v })} />}
          {usesStroke && (
            <Slider
              label={isMotif(layer.shape) ? 'Kontur (0 = gefüllt)' : 'Linienstärke'}
              value={layer.stroke}
              min={0}
              max={12}
              step={0.1}
              show={layer.stroke ? `${layer.stroke} px` : 'gefüllt'}
              onChange={(v) => update({ stroke: v })}
            />
          )}
          <Slider label="Drehung" value={layer.angle} min={0} max={359} step={1} show={`${Math.round(drawnAngle(layer))}°`} onChange={(v) => update({ angle: v })} />
          {isMotif(layer.shape) && <Slider label="Drehung der Figur" value={layer.spin} min={-180} max={180} step={1} show={`${Math.round(layer.spin)}°`} onChange={(v) => update({ spin: v })} />}
          {usesCount && (
            <Slider
              label={layer.shape === 'target' ? 'Ringe' : isMotif(layer.shape) ? 'Anzahl' : 'Felder pro Seite'}
              value={layer.count}
              min={1}
              max={layer.shape === 'target' ? 12 : 40}
              step={1}
              onChange={(v) => update({ count: v })}
            />
          )}
          {isMotif(layer.shape) && <Slider label="Zufall" value={layer.jitter} min={0} max={1} step={0.01} show={`${Math.round(layer.jitter * 100)} %`} onChange={(v) => update({ jitter: v })} />}
        </div>
      )}
    </div>
  )
}
