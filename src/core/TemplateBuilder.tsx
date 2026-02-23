import type { Template } from './types'
import type { WidgetRegistry } from './WidgetRegistry'
import { useTemplateState } from './useTemplateState'
import { BuilderNode } from './BuilderNode'
import { WidgetSettingsPanel } from './WidgetSettingsPanel'
import './template-builder.css'

interface TemplateBuilderProps {
  template: Template
  onChange: (template: Template) => void
  registry: WidgetRegistry
  sampleData?: Record<string, unknown>
}

function extractPropertyPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const paths: string[] = []
  for (const key of Object.keys(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    paths.push(path)
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      paths.push(...extractPropertyPaths(obj[key] as Record<string, unknown>, path))
    }
  }
  return paths
}

export function TemplateBuilder({ template, onChange, registry, sampleData }: TemplateBuilderProps) {
  const {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
  } = useTemplateState(template, onChange)

  const availableProperties = sampleData ? extractPropertyPaths(sampleData) : undefined

  return (
    <div className="tb-builder">
      <div className="tb-builder-canvas">
        <BuilderNode
          node={template.root}
          registry={registry}
          sampleData={sampleData}
          selectedNodeId={selectedNodeId}
          onSelect={setSelectedNodeId}
          onAddChild={(parentId, child) => addChild(parentId, child)}
          onRemove={removeNode}
          onUpdateSpan={(id, span) => updateNode(id, (n) => ({ ...n, span }))}
        />
      </div>

      {selectedNode && (
        <div className="tb-builder-sidebar">
          <WidgetSettingsPanel
            node={selectedNode}
            registry={registry}
            availableProperties={availableProperties}
            onUpdate={updateNode}
          />
        </div>
      )}
    </div>
  )
}
