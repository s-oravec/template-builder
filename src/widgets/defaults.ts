import type { WidgetRegistry } from '../core/WidgetRegistry'
import { textWidget } from './text'
import { markdownWidget } from './markdown'
import { pillsWidget } from './pills'
import { tableWidget } from './table'

export function registerDefaults(registry: WidgetRegistry) {
  registry.register(textWidget)
  registry.register(markdownWidget)
  registry.register(pillsWidget)
  registry.register(tableWidget)
}
