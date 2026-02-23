import type { ComponentType } from 'react'

// --- Layout ---

export interface LayoutNode {
  id: string
  type: 'container' | 'widget'

  // Container properties
  direction?: 'vertical' | 'horizontal'
  children?: LayoutNode[]

  // Grid span (1-12), used when parent is horizontal
  span?: number

  // Widget properties
  widgetType?: string
  binding?: WidgetBinding
  config?: Record<string, any>
}

export interface WidgetBinding {
  mode: 'static' | 'property'
  propertyPath?: string
  staticValue?: any
}

export interface Template {
  id: string
  name: string
  root: LayoutNode
}

// --- Widget Registry ---

export interface WidgetRendererProps {
  value: any
  config: Record<string, any>
}

export interface WidgetEditorProps {
  config: Record<string, any>
  binding: WidgetBinding
  onChange: (config: Record<string, any>, binding: WidgetBinding) => void
  availableProperties?: string[]
}

export interface WidgetDefinition {
  type: string
  name: string
  category?: string
  icon?: ComponentType
  Renderer: ComponentType<WidgetRendererProps>
  Editor: ComponentType<WidgetEditorProps>
  defaultConfig: Record<string, any>
  defaultBinding: WidgetBinding
}
