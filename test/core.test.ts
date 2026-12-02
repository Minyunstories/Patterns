import { decode, encode, isColor, layerSvg, normalizeLayer, PRESETS, resolve, tileAngle, toCss, toSvg, MOTIFS, STRUCTURES, type Pattern } from '../src/index'

describe('normalizeLayer', () => {
  it('fills defaults and clamps values', () => {
    const l = normalizeLayer({ shape: 'dot', cell: 9999, opacity: -1, angle: -90 })
    expect(l.cell).toBe(400)
    expect(l.opacity).toBe(0)
    expect(l.angle).toBe(270)
    expect(l.color).toBe('#ffffff')
  })
  it('turns unknown shapes into dots', () => {
    expect(normalizeLayer({ shape: 'nope' as never }).shape).toBe('dot')
  })
})

describe('isColor', () => {
  it('accepts CSS colours', () => {
    for (const c of ['#fff', '#a594ffcc', 'rgb(1, 2, 3)', 'rgba(246,238,224,.1)', 'hsl(200 50% 40%)', 'white']) expect(isColor(c)).toBe(true)
  })
  it('refuses anything that could break out of the SVG', () => {
    for (const c of ["red'/><script>", 'url(x)', '#ggg', 'rgb(1,2,3)"', '']) expect(isColor(c)).toBe(false)
  })
  it('falls back to the default for a bad colour', () => {
    expect(layerSvg({ shape: 'dot', color: "x'/><script>alert(1)</script>" }).svg).not.toContain('script')
  })
})

describe('tileAngle', () => {
  it('keeps angles that tile', () => {
    expect(tileAngle(45, 10, 10)).toMatchObject({ deg: 45, quarter: false })
    expect(tileAngle(45, 10, 10).side).toBeCloseTo(10 * Math.SQRT2)
    expect(tileAngle(90, 10, 10)).toMatchObject({ deg: 90, quarter: true })
  })
  it('snaps to the nearest tileable angle', () => {
    // atan(1/2) = 26.57° is closer to 30° than atan(2/3) = 33.69°
    expect(tileAngle(30, 10, 10).deg).toBeCloseTo(26.565, 2)
  })
  it('only allows quarter turns for cells with irrational proportions', () => {
    expect(tileAngle(40, 10, 10 * Math.sqrt(3))).toMatchObject({ deg: 0, quarter: true })
  })
})

describe('rendering', () => {
  const every: Pattern[] = [...MOTIFS, ...STRUCTURES].flatMap((shape) => [
    { layers: [{ shape }] },
    { layers: [{ shape, angle: 37, layout: 'scatter', count: 7, jitter: 0.5 }] },
    { layers: [{ shape, angle: 90, layout: 'brick', stroke: 2 }] },
  ])

  it('renders every shape, layout and angle to valid-looking SVG', () => {
    for (const p of every) {
      const { svg, width, height } = layerSvg(p.layers[0], 3)
      expect(svg.startsWith('<svg')).toBe(true)
      expect(svg).not.toContain('NaN')
      expect(svg).not.toContain('undefined')
      expect(width).toBeGreaterThan(0)
      expect(height).toBeGreaterThan(0)
    }
  })

  it('parses as XML', () => {
    for (const p of every) {
      const doc = new DOMParser().parseFromString(layerSvg(p.layers[0], 3).svg, 'image/svg+xml')
      expect(doc.getElementsByTagName('parsererror').length).toBe(0)
    }
  })

  it('is the same for the same seed and differs for another', () => {
    const p: Pattern = { layers: [{ shape: 'star', layout: 'scatter', count: 8 }], seed: 4 }
    expect(toCss(p).backgroundImage).toBe(toCss({ ...p }).backgroundImage)
    expect(toCss({ ...p, seed: 5 }).backgroundImage).not.toBe(toCss(p).backgroundImage)
  })

  it('gives whole-pixel tiles for turned layers', () => {
    const { width, height } = layerSvg({ shape: 'lines', cell: 13, angle: 45 })
    expect(Number.isInteger(width)).toBe(true)
    expect(width).toBe(height)
  })

  it('lists layers top first in CSS', () => {
    const css = toCss({ layers: [{ shape: 'dot', cell: 10 }, { shape: 'grid', cell: 50 }] })
    expect(css.layers).toHaveLength(2)
    expect(css.backgroundSize.startsWith('50px 50px')).toBe(true)
  })

  it('returns empty CSS for no pattern', () => {
    expect(toCss(null).backgroundImage).toBe('')
  })

  it('makes a whole picture', () => {
    const svg = toSvg(PRESETS[0].pattern, 200, 100, '#123456')
    expect(svg).toContain("width='200'")
    expect(svg).toContain('#123456')
  })
})

describe('encode / decode / resolve', () => {
  it('round-trips and leaves out defaults', () => {
    const p: Pattern = { layers: [{ shape: 'dot', cell: 24, size: 0.5 }], seed: 9 }
    const text = encode(p)
    expect(text).toBe('{"layers":[{"shape":"dot","size":0.5}],"seed":9}')
    expect(decode(text)).toEqual({ layers: [{ shape: 'dot', size: 0.5 }], seed: 9 })
  })
  it('refuses junk', () => {
    expect(decode('dots')).toBeNull()
    expect(decode('{broken')).toBeNull()
    expect(decode('{"x":1}')).toBeNull()
  })
  it('resolves names first, then codes', () => {
    const named = { dots: { layers: [{ shape: 'dot' as const }] } }
    expect(resolve('dots', named)).toBe(named.dots)
    expect(resolve('{"layers":[{"shape":"grid"}]}')).toEqual({ layers: [{ shape: 'grid' }], seed: 1 })
    expect(resolve('unknown', named)).toBeUndefined()
    expect(resolve(undefined)).toBeUndefined()
  })
})
