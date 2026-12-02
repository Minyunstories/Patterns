import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { PatternEditor } from '../src/react/index'
import type { Pattern } from '../src/index'

function Host({ start, spy }: { start: Pattern | null; spy: (p: Pattern | null) => void }) {
  const [value, setValue] = useState(start)
  return <PatternEditor value={value} onChange={(p) => (spy(p), setValue(p))} />
}

it('picks a preset, adds a layer and clears', () => {
  const spy = vi.fn()
  render(<Host start={null} spy={spy} />)
  fireEvent.click(screen.getByText('Waben'))
  expect(spy.mock.lastCall?.[0].layers[0].shape).toBe('hexgrid')
  fireEvent.click(screen.getByText('+ Ebene'))
  expect(spy.mock.lastCall?.[0].layers).toHaveLength(2)
  fireEvent.change(screen.getByLabelText('Form'), { target: { value: 'star' } })
  expect(spy.mock.lastCall?.[0].layers[1].shape).toBe('star')
  fireEvent.click(screen.getByText('Ohne'))
  expect(spy.mock.lastCall?.[0]).toBeNull()
})

it('marks the chosen preset, also after a save and load', () => {
  render(<PatternEditor value={{ layers: [{ shape: 'hexgrid', cell: 30, stroke: 1.2, opacity: 0.1 }], seed: 1 }} onChange={() => {}} />)
  expect(screen.getByRole('button', { name: 'Waben' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'Punkte' })).toHaveAttribute('aria-pressed', 'false')
})
