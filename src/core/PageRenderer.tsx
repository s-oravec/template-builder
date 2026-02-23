import type { LayoutNode, Template } from './types'
import type { WidgetRegistry } from './WidgetRegistry'
import { resolveBinding } from './resolveBinding'

interface PageRendererProps {
  template: Template
  data: Record<string, any>
  registry: WidgetRegistry
}

export function PageRenderer({ template, data, registry }: PageRendererProps) {
  return (
    <div className="tb-page">
      <RenderNode node={template.root} data={data} registry={registry} />
    </div>
  )
}

function RenderNode({
  node,
  data,
  registry,
}: {
  node: LayoutNode
  data: Record<string, any>
  registry: WidgetRegistry
}) {
  if (node.type === 'widget') {
    return <RenderWidget node={node} data={data} registry={registry} />
  }

  // Container
  const isHorizontal = node.direction === 'horizontal'

  const style: React.CSSProperties = isHorizontal
    ? {
        display: 'grid',
        gridTemplateColumns: (node.children ?? [])
          .map((child) => `${child.span ?? 12}fr`)
          .join(' '),
        gap: '16px',
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }

  return (
    <div style={style}>
      {(node.children ?? []).map((child) => (
        <RenderNode key={child.id} node={child} data={data} registry={registry} />
      ))}
    </div>
  )
}

function RenderWidget({
  node,
  data,
  registry,
}: {
  node: LayoutNode
  data: Record<string, any>
  registry: WidgetRegistry
}) {
  if (!node.widgetType) return null

  const definition = registry.get(node.widgetType)
  if (!definition) return null

  const value = resolveBinding(node.binding, data)

  // Skip widget if property-bound but value is missing
  if (node.binding?.mode === 'property' && value === undefined) {
    return null
  }

  const Renderer = definition.Renderer
  return <Renderer value={value} config={node.config ?? {}} />
}
