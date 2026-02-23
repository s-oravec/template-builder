// Types
export type {
  LayoutNode,
  Template,
  WidgetBinding,
  WidgetDefinition,
  WidgetRendererProps,
  WidgetEditorProps,
} from './core/types'

// Core
export { createWidgetRegistry } from './core/WidgetRegistry'
export type { WidgetRegistry } from './core/WidgetRegistry'
export { resolveBinding } from './core/resolveBinding'

// Widgets
export { textWidget } from './widgets/text'
export { markdownWidget } from './widgets/markdown'
export { pillsWidget } from './widgets/pills'
export { tableWidget } from './widgets/table'
export { registerDefaults } from './widgets/defaults'

// Hooks
export { useUndoRedo } from './core/useUndoRedo'

// Components
export { PageRenderer } from './core/PageRenderer'
export { TemplateBuilder } from './core/TemplateBuilder'
