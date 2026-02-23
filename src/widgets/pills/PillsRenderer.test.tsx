import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PillsRenderer } from './PillsRenderer'

describe('PillsRenderer', () => {
  it('renders each string as a pill', () => {
    render(<PillsRenderer value={['alpha', 'beta', 'gamma']} config={{}} />)
    expect(screen.getByText('alpha')).toBeInTheDocument()
    expect(screen.getByText('beta')).toBeInTheDocument()
    expect(screen.getByText('gamma')).toBeInTheDocument()
  })

  it('renders nothing when value is undefined', () => {
    const { container } = render(<PillsRenderer value={undefined} config={{}} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing when value is empty array', () => {
    const { container } = render(<PillsRenderer value={[]} config={{}} />)
    expect(container.firstChild).toBeNull()
  })
})
