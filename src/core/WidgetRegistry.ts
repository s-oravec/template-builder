import type { WidgetDefinition } from './types'

export interface WidgetRegistry {
  register(definition: WidgetDefinition): void
  get(type: string): WidgetDefinition | undefined
  getAll(): WidgetDefinition[]
}

export function createWidgetRegistry(): WidgetRegistry {
  const widgets = new Map<string, WidgetDefinition>()

  return {
    register(definition: WidgetDefinition) {
      if (widgets.has(definition.type)) {
        throw new Error(`Widget type "${definition.type}" is already registered`)
      }
      widgets.set(definition.type, definition)
    },
    get(type: string) {
      return widgets.get(type)
    },
    getAll() {
      return Array.from(widgets.values())
    },
  }
}
