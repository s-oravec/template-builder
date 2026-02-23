import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PageRenderer } from './PageRenderer'
import { createWidgetRegistry } from './WidgetRegistry'
import { registerDefaults } from '../widgets/defaults'
import type { Template } from './types'

const registry = createWidgetRegistry()
registerDefaults(registry)

const sampleData = {
  name: 'Alice',
  bio: '**Engineer** at Acme',
  tags: ['react', 'typescript'],
  missing: undefined,
}

const template: Template = {
  id: 't1',
  name: 'Test',
  root: {
    id: 'root',
    type: 'container',
    direction: 'vertical',
    children: [
      {
        id: 's1',
        type: 'container',
        direction: 'horizontal',
        children: [
          {
            id: 'col1',
            type: 'container',
            direction: 'vertical',
            span: 8,
            children: [
              {
                id: 'w1',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'property', propertyPath: 'name' },
                config: { fontSize: 24 },
              },
            ],
          },
          {
            id: 'col2',
            type: 'container',
            direction: 'vertical',
            span: 4,
            children: [
              {
                id: 'w2',
                type: 'widget',
                widgetType: 'pills',
                binding: { mode: 'property', propertyPath: 'tags' },
                config: {},
              },
            ],
          },
        ],
      },
    ],
  },
}

describe('PageRenderer', () => {
  it('renders widgets with resolved property values', () => {
    render(<PageRenderer template={template} data={sampleData} registry={registry} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('react')).toBeInTheDocument()
    expect(screen.getByText('typescript')).toBeInTheDocument()
  })

  it('skips widgets when bound property is missing', () => {
    const tmpl: Template = {
      id: 't2',
      name: 'Test',
      root: {
        id: 'root',
        type: 'container',
        direction: 'vertical',
        children: [
          {
            id: 'w1',
            type: 'widget',
            widgetType: 'text',
            binding: { mode: 'property', propertyPath: 'nonexistent' },
            config: {},
          },
          {
            id: 'w2',
            type: 'widget',
            widgetType: 'text',
            binding: { mode: 'static', staticValue: 'Always visible' },
            config: {},
          },
        ],
      },
    }
    render(<PageRenderer template={tmpl} data={sampleData} registry={registry} />)
    expect(screen.queryByText('nonexistent')).not.toBeInTheDocument()
    expect(screen.getByText('Always visible')).toBeInTheDocument()
  })

  it('renders static widget values', () => {
    const tmpl: Template = {
      id: 't3',
      name: 'Test',
      root: {
        id: 'root',
        type: 'container',
        direction: 'vertical',
        children: [
          {
            id: 'w1',
            type: 'widget',
            widgetType: 'text',
            binding: { mode: 'static', staticValue: 'Static content' },
            config: {},
          },
        ],
      },
    }
    render(<PageRenderer template={tmpl} data={sampleData} registry={registry} />)
    expect(screen.getByText('Static content')).toBeInTheDocument()
  })
})
