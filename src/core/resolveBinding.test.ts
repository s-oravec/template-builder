import { describe, it, expect } from 'vitest'
import { resolveBinding } from './resolveBinding'
import type { WidgetBinding } from './types'

describe('resolveBinding', () => {
  const data = {
    name: 'Alice',
    tags: ['engineer', 'lead'],
    details: { bio: 'Hello world', age: 30 },
    contacts: [{ name: 'Bob', email: 'bob@example.com' }],
  }

  it('returns static value when mode is static', () => {
    const binding: WidgetBinding = { mode: 'static', staticValue: 'Hello' }
    expect(resolveBinding(binding, data)).toBe('Hello')
  })

  it('resolves a top-level property', () => {
    const binding: WidgetBinding = { mode: 'property', propertyPath: 'name' }
    expect(resolveBinding(binding, data)).toBe('Alice')
  })

  it('resolves a nested property with dot notation', () => {
    const binding: WidgetBinding = { mode: 'property', propertyPath: 'details.bio' }
    expect(resolveBinding(binding, data)).toBe('Hello world')
  })

  it('resolves an array property', () => {
    const binding: WidgetBinding = { mode: 'property', propertyPath: 'tags' }
    expect(resolveBinding(binding, data)).toEqual(['engineer', 'lead'])
  })

  it('returns undefined when property does not exist', () => {
    const binding: WidgetBinding = { mode: 'property', propertyPath: 'missing.path' }
    expect(resolveBinding(binding, data)).toBeUndefined()
  })

  it('returns undefined when binding is undefined', () => {
    expect(resolveBinding(undefined, data)).toBeUndefined()
  })
})
