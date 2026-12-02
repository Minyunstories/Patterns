# Patterns – der Mustergenerator

Kachelbare, geometrische Hintergründe als SVG und CSS, für Kanban, Writer und alle weiteren Apps.
Ohne Abhängigkeiten; der Editor ist optional und braucht React.

**Spielwiese:** https://minyunstories.github.io/Patterns/ – Muster zusammenstellen, Code kopieren, als SVG oder PNG laden.

## Was er kann

- **22 Formen**: Figuren (Punkt, Ring, Quadrat, Raute, Dreieck, Sechseck, Plus, Kreuz, Stern, Herz, Tropfen) und Flächen/Linien (Linien, Raster, Welle, Zickzack, Schuppen, Schachbrett, Waben, Dreiecksnetz, Bögen, Labyrinth, Zielscheibe).
- **Anordnung** der Figuren: Raster, versetzt oder verstreut (gleichmäßig verteilt, ohne Klumpen).
- **Einstellungen pro Ebene**: Abstand, Größe, Linienstärke oder gefüllt, Farbe, Deckkraft, Drehung der Ebene, Drehung der Figur, Anzahl, Zufall.
- **Bis zu 6 Ebenen** übereinander.
- **Zufallswert (seed)**: zufällige Muster sehen auf jedem Gerät gleich aus; „Neu würfeln“ verteilt neu.
- **Nahtlos**: Jede Ebene wird als kleine Kachel erzeugt, die sich ohne Kanten wiederholt – auch gedreht (der Winkel rastet auf den nächsten ein, der nahtlos kachelt).
- **Sicher speichern**: Ein Muster ist ein kurzer JSON-Text. Beim Einlesen wird alles geprüft; Farben, die aus dem SVG ausbrechen könnten, werden verworfen.
- **Vorlagen**: 21 fertige Muster zum Start.

## Einbinden

```
npm install github:Minyunstories/Patterns#<commit>
```

```ts
import { toCss, encode, resolve, type Pattern } from 'patterns'

const pattern: Pattern = { layers: [{ shape: 'hexgrid', cell: 30, stroke: 1.2, opacity: 0.1 }] }

// Als CSS-Hintergrund (Ergebnisse werden zwischengespeichert)
const css = toCss(pattern)
element.style.backgroundImage = css.backgroundImage
element.style.backgroundSize = css.backgroundSize
// css.layers: einzelne Ebenen, um eigene Ebenen (z. B. einen Verlauf) davor zu setzen

// Speichern und wieder einlesen
const text = encode(pattern) // '{"layers":[{"shape":"hexgrid","cell":30,"stroke":1.2,"opacity":0.1}]}'
const back = resolve(text, { dots: OLD_DOTS }) // erst Namen (z. B. alte Muster-Ids), dann Code
```

### Editor (React)

```tsx
import { PatternEditor, PatternSwatch, patternStyle } from 'patterns/react'

<PatternEditor value={pattern} onChange={setPattern} background={board.color} color="#ffffff" />
```

Aussehen über CSS-Variablen: `--pattern-editor-fg`, `--pattern-editor-muted`, `--pattern-editor-line`, `--pattern-editor-field`, `--pattern-editor-accent`.

Weitere Optionen: `presets` (eigene Vorlagen, `[]` blendet sie aus), `preview` (große Vorschau an/aus), `allowNone` („Ohne“ anbieten).

### Weitere Funktionen

- `toSvg(pattern, breite, höhe, hintergrund?)` – das ganze Muster als ein Bild.
- `layerSvg(ebene, seed)` – eine Ebene als kachelbares SVG.
- `tint(pattern, farbe)` – alle Ebenen in einer Farbe.
- `PRESETS`, `PRESET_PATTERNS`, `SHAPE_NAMES`, `LAYOUT_NAMES` – Vorlagen und deutsche Namen.

## Entwicklung

```
npm install
npm run dev        # Spielwiese lokal
npm test
npm run build      # dist/ neu bauen – dist/ wird mit eingecheckt
```

Die Apps binden einen festen Stand (Commit) ein, damit sich nichts ungefragt ändert. Neue Version: `version` in package.json erhöhen, `npm run build`, committen und pushen; in der App dann `npm install github:Minyunstories/Patterns#<neuer commit>`.
