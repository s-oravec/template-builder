import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AddWidgetMenu } from './AddWidgetMenu'
import type { WidgetDefinition } from './types'

const Stub = () => null

const widgets: WidgetDefinition[] = [
  {
    type: 'text',
    name: 'Text',
    category: 'Content',
    Renderer: Stub,
    Editor: Stub,
    defaultConfig: {},
    defaultBinding: { mode: 'static', staticValue: '' },
  },
  {
    type: 'markdown',
    name: 'Markdown',
    category: 'Content',
    Renderer: Stub,
    Editor: Stub,
    defaultConfig: {},
    defaultBinding: { mode: 'static', staticValue: '' },
  },
  {
    type: 'pills',
    name: 'Pills',
    category: 'Display',
    Renderer: Stub,
    Editor: Stub,
    defaultConfig: {},
    defaultBinding: { mode: 'static', staticValue: [] },
  },
  {
    type: 'table',
    name: 'Table',
    category: 'Data',
    Renderer: Stub,
    Editor: Stub,
    defaultConfig: {},
    defaultBinding: { mode: 'static', staticValue: [] },
  },
  {
    type: 'custom',
    name: 'Custom',
    Renderer: Stub,
    Editor: Stub,
    defaultConfig: {},
    defaultBinding: { mode: 'static', staticValue: '' },
  },
]

describe('AddWidgetMenu', () => {
  it('renders the trigger button', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    expect(screen.getByText('+ Add')).toBeInTheDocument()
  })

  it('opens the popover on click', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    fireEvent.click(screen.getByText('+ Add'))
    expect(screen.getByPlaceholderText('Search widgets...')).toBeInTheDocument()
  })

  it('groups widgets by category', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    fireEvent.click(screen.getByText('+ Add'))
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.getByText('Display')).toBeInTheDocument()
    expect(screen.getByText('Data')).toBeInTheDocument()
    expect(screen.getByText('Other')).toBeInTheDocument()
  })

  it('filters widgets by search', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    fireEvent.click(screen.getByText('+ Add'))
    fireEvent.change(screen.getByPlaceholderText('Search widgets...'), {
      target: { value: 'tab' },
    })
    expect(screen.getByText('Table')).toBeInTheDocument()
    expect(screen.queryByText('Text')).not.toBeInTheDocument()
    expect(screen.queryByText('Pills')).not.toBeInTheDocument()
  })

  it('shows empty state when no widgets match', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    fireEvent.click(screen.getByText('+ Add'))
    fireEvent.change(screen.getByPlaceholderText('Search widgets...'), {
      target: { value: 'zzz' },
    })
    expect(screen.getByText('No widgets found')).toBeInTheDocument()
  })

  it('calls onSelect and closes on item click', () => {
    const onSelect = vi.fn()
    render(<AddWidgetMenu widgets={widgets} onSelect={onSelect} />)
    fireEvent.click(screen.getByText('+ Add'))
    fireEvent.click(screen.getByText('Text'))
    expect(onSelect).toHaveBeenCalledWith(widgets[0])
    expect(screen.queryByPlaceholderText('Search widgets...')).not.toBeInTheDocument()
  })

  it('closes on click outside', () => {
    render(<AddWidgetMenu widgets={widgets} onSelect={() => {}} />)
    fireEvent.click(screen.getByText('+ Add'))
    expect(screen.getByPlaceholderText('Search widgets...')).toBeInTheDocument()
    fireEvent.mouseDown(document.body)
    expect(screen.queryByPlaceholderText('Search widgets...')).not.toBeInTheDocument()
  })
})
