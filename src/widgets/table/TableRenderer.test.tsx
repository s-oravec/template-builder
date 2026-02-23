import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TableRenderer } from './TableRenderer'

describe('TableRenderer', () => {
  const data = [
    { name: 'Alice', email: 'alice@test.com' },
    { name: 'Bob', email: 'bob@test.com' },
  ]

  const config = {
    columns: [
      { header: 'Name', propertyKey: 'name' },
      { header: 'Email', propertyKey: 'email' },
    ],
  }

  it('renders table headers', () => {
    render(<TableRenderer value={data} config={config} />)
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('renders table rows', () => {
    render(<TableRenderer value={data} config={config} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('bob@test.com')).toBeInTheDocument()
  })

  it('renders nothing when value is undefined', () => {
    const { container } = render(<TableRenderer value={undefined} config={config} />)
    expect(container.firstChild).toBeNull()
  })

  it('auto-generates columns from data keys when no columns configured', () => {
    render(<TableRenderer value={data} config={{}} />)
    expect(screen.getByText('name')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })
})
