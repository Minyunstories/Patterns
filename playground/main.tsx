import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { decode, encode, PRESETS, toCss, toSvg, type Pattern } from '../src/index'
import { PatternEditor, patternStyle } from '../src/react/index'
import './playground.css'

const BACKGROUNDS = ['#2c3e57', '#3b2f5c', '#1f4d45', '#5a2e3a', '#4a3b1f', '#0c1118', '#e9e3d6']

function fromHash(): Pattern | null {
  try {
    return decode(decodeURIComponent(location.hash.slice(1)))
  } catch {
    return null
  }
}

function download(name: string, blob: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

async function png(svg: string, width: number, height: number): Promise<Blob> {
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(img, 0, 0)
  return new Promise((done) => canvas.toBlob((b) => done(b!), 'image/png'))
}

function App() {
  const [pattern, setPattern] = useState<Pattern | null>(() => fromHash() ?? PRESETS[10].pattern)
  const [background, setBackground] = useState(BACKGROUNDS[0])
  const [copied, setCopied] = useState('')
  const code = pattern ? encode(pattern) : ''
  const css = useMemo(() => toCss(pattern), [pattern])

  useEffect(() => {
    history.replaceState(null, '', code ? `#${encodeURIComponent(code)}` : location.pathname)
  }, [code])

  const copy = (label: string, text: string) => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(label)
      setTimeout(() => setCopied(''), 1500)
    })
  }

  return (
    <div className="pg" style={patternStyle(pattern, background)}>
      <main className="pg-panel">
        <h1>Mustergenerator</h1>
        <p className="pg-muted">Kachelbare geometrische Hintergründe für Kanban, Writer und weitere Apps. Der Hintergrund dieser Seite zeigt das Muster in groß.</p>
        <div className="pg-bgs" role="group" aria-label="Hintergrundfarbe">
          {BACKGROUNDS.map((c) => (
            <button key={c} type="button" aria-label={`Hintergrund ${c}`} aria-pressed={c === background} style={{ background: c }} onClick={() => setBackground(c)} />
          ))}
          <input type="color" aria-label="Eigene Hintergrundfarbe" value={background} onChange={(e) => setBackground(e.target.value)} />
        </div>
        <PatternEditor value={pattern} onChange={setPattern} background={background} />
        <div className="pg-actions">
          <button type="button" disabled={!pattern} onClick={() => copy('Code', code)}>
            Muster-Code kopieren
          </button>
          <button type="button" disabled={!pattern} onClick={() => copy('CSS', `background-color: ${background};\nbackground-image: ${css.backgroundImage};\nbackground-size: ${css.backgroundSize};`)}>
            CSS kopieren
          </button>
          <button type="button" disabled={!pattern} onClick={() => download('muster.svg', new Blob([toSvg(pattern, 1920, 1080, background)], { type: 'image/svg+xml' }))}>
            SVG (1920 × 1080)
          </button>
          <button type="button" disabled={!pattern} onClick={() => void png(toSvg(pattern, 1920, 1080, background), 1920, 1080).then((b) => download('muster.png', b))}>
            PNG (1920 × 1080)
          </button>
          {copied && <span className="pg-muted">{copied} kopiert</span>}
        </div>
        {pattern && <code className="pg-code">{code}</code>}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
