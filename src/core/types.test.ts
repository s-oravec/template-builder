import { describe, it, expect } from 'vitest'
import type { LayoutNode, Template, WidgetBinding } from './types'

describe('types', () => {
  it('can create a widget node', () => {
    const node: LayoutNode = {
      id: 'w1',
      type: 'widget',
      widgetType: 'text',
      binding: { mode: 'property', propertyPath: 'name' },
      config: { fontSize: 16 },
    }
    expect(node.type).toBe('widget')
    expect(node.binding?.propertyPath).toBe('name')
  })

  it('can create a container node with children', () => {
    const node: LayoutNode = {
      id: 'c1',
      type: 'container',
      direction: 'horizontal',
      children: [
        { id: 'col1', type: 'container', direction: 'vertical', span: 6, children: [] },
        { id: 'col2', type: 'container', direction: 'vertical', span: 6, children: [] },
      ],
    }
    expect(node.children).toHaveLength(2)
    expect(node.children![0].span).toBe(6)
  })

  it('can create a full template', () => {
    const template: Template = {
      id: 't1',
      name: 'Person Template',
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
                  { id: 'w1', type: 'widget', widgetType: 'text', binding: { mode: 'property', propertyPath: 'name' }, config: {} },
                ],
              },
            ],
          },
        ],
      },
    }
    expect(template.root.type).toBe('container')
  })
})
