import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MarkdownRenderer } from './MarkdownRenderer'

describe('MarkdownRenderer', () => {
  it('renders markdown as HTML', () => {
    render(<MarkdownRenderer value="**bold text**" config={{}} />)
    const bold = screen.getByText('bold text')
    expect(bold.tagName).toBe('STRONG')
  })

  it('renders nothing when value is undefined', () => {
    const { container } = render(<MarkdownRenderer value={undefined} config={{}} />)
    expect(container.firstChild).toBeNull()
  })
})
