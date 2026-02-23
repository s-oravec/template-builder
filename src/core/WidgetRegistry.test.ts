import { describe, it, expect } from 'vitest'
import { createWidgetRegistry } from './WidgetRegistry'
import type { WidgetDefinition } from './types'

const mockWidget: WidgetDefinition = {
  type: 'test-widget',
  name: 'Test Widget',
  Renderer: () => null,
  Editor: () => null,
  defaultConfig: { foo: 'bar' },
  defaultBinding: { mode: 'static', staticValue: '' },
}

describe('WidgetRegistry', () => {
  it('registers and retrieves a widget', () => {
    const registry = createWidgetRegistry()
    registry.register(mockWidget)
    expect(registry.get('test-widget')).toBe(mockWidget)
  })

  it('returns undefined for unknown widget type', () => {
    const registry = createWidgetRegistry()
    expect(registry.get('unknown')).toBeUndefined()
  })

  it('lists all registered widgets', () => {
    const registry = createWidgetRegistry()
    registry.register(mockWidget)
    registry.register({ ...mockWidget, type: 'other', name: 'Other' })
    expect(registry.getAll()).toHaveLength(2)
  })

  it('throws on duplicate registration', () => {
    const registry = createWidgetRegistry()
    registry.register(mockWidget)
    expect(() => registry.register(mockWidget)).toThrow()
  })
})
