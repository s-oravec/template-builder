import { forwardRef, useEffect, useImperativeHandle } from 'react'
import type { Template } from './types'
import type { WidgetRegistry } from './WidgetRegistry'
import { useTemplateState } from './useTemplateState'
import { BuilderNode } from './BuilderNode'
import { WidgetSettingsPanel } from './WidgetSettingsPanel'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable } from '@dnd-kit/dom/sortable'
import './template-builder.css'

export interface TemplateBuilderHandle {
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
}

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

export const TemplateBuilder = forwardRef<TemplateBuilderHandle, TemplateBuilderProps>(
  function TemplateBuilder({ template, onChange, registry, sampleData }, ref) {
  const {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
    moveNode,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useTemplateState(template, onChange)

  useImperativeHandle(ref, () => ({ undo, redo, canUndo, canRedo }), [undo, redo, canUndo, canRedo])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo])

  const availableProperties = sampleData ? extractPropertyPaths(sampleData) : undefined

  return (
    <div className="tb-builder">
      <DragDropProvider
        onDragEnd={(event) => {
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
})
