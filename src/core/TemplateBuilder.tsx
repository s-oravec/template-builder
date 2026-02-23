import { useEffect, useState } from 'react'
import type { Template } from './types'
import type { WidgetRegistry } from './WidgetRegistry'
import { useTemplateState } from './useTemplateState'
import { BuilderNode } from './BuilderNode'
import { WidgetSettingsPanel } from './WidgetSettingsPanel'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable } from '@dnd-kit/dom/sortable'
import './template-builder.css'

interface TemplateBuilderProps {
  template: Template
  onChange: (template: Template) => void
  registry: WidgetRegistry
  sampleData?: Record<string, unknown>
  onUndo?: () => void
  onRedo?: () => void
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

export function TemplateBuilder({ template, onChange, registry, sampleData, onUndo, onRedo }: TemplateBuilderProps) {
  const {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
    moveNode,
  } = useTemplateState(template, onChange)

  useEffect(() => {
    if (!onUndo && !onRedo) return
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        onUndo?.()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        onRedo?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onUndo, onRedo])

  const availableProperties = sampleData ? extractPropertyPaths(sampleData) : undefined
  const [draggingId, setDraggingId] = useState<string | null>(null)

  return (
    <div className="tb-builder">
      <DragDropProvider
        onDragStart={(event) => {
          setDraggingId(String(event.operation.source?.id ?? ''))
        }}
        onDragEnd={(event) => {
          setDraggingId(null)
          if (event.canceled) return
          const { source, target } = event.operation
          if (!source || !target) return
          if (!isSortable(source) || !isSortable(target)) return

          const sourceId = String(source.id)
          const newParentId = String(target.sortable.group ?? target.id)
          const newIndex = target.sortable.index

          moveNode(sourceId, newParentId, newIndex)
        }}
      >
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
            draggingId={draggingId}
          />
        </div>
      </DragDropProvider>

      {selectedNode && (
        <div className="tb-builder-sidebar">
          <WidgetSettingsPanel
            node={selectedNode}
            registry={registry}
            availableProperties={availableProperties}
            onUpdate={updateNode}
            onClose={() => setSelectedNodeId(null)}
          />
        </div>
      )}
    </div>
  )
}
