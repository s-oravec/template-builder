import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TextRenderer } from './TextRenderer'

describe('TextRenderer', () => {
  it('renders text value', () => {
    render(<TextRenderer value="Hello World" config={{}} />)
    expect(screen.getByText('Hello World')).toBeInTheDocument()
  })

  it('applies font config', () => {
    render(
      <TextRenderer
        value="Styled"
        config={{ fontSize: 24, fontWeight: 'bold', color: '#ff0000', textAlign: 'center' }}
      />
    )
    const el = screen.getByText('Styled')
    expect(el).toHaveStyle({ fontSize: '24px', fontWeight: 'bold', color: '#ff0000', textAlign: 'center' })
  })

  it('renders nothing when value is undefined', () => {
    const { container } = render(<TextRenderer value={undefined} config={{}} />)
    expect(container.firstChild).toBeNull()
  })
})
