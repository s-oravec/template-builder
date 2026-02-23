import type { LayoutNode } from './types'
import type { WidgetRegistry } from './WidgetRegistry'
import { resolveBinding } from './resolveBinding'
import { useSortable } from '@dnd-kit/react/sortable'

interface BuilderNodeProps {
  node: LayoutNode
  registry: WidgetRegistry
  sampleData?: Record<string, unknown>
  selectedNodeId: string | null
  onSelect: (id: string) => void
  onAddChild: (parentId: string, child: LayoutNode) => void
  onRemove: (id: string) => void
  onUpdateSpan: (id: string, span: number) => void
  depth?: number
}

function SortableBuilderItem({
  node,
  index,
  parentId,
  children,
}: {
  node: LayoutNode
  index: number
  parentId: string
  children: React.ReactNode
}) {
  const { ref, isDragging } = useSortable({
    id: node.id,
    index,
    group: parentId,
  })

  return (
    <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1 }}>
      {children}
    </div>
  )
}

let nextId = 1
export function generateId() {
  return `node-${Date.now()}-${nextId++}`
}

export function BuilderNode({
  node,
  registry,
  sampleData,
  selectedNodeId,
  onSelect,
  onAddChild,
  onRemove,
  onUpdateSpan,
  depth = 0,
}: BuilderNodeProps) {
  const isSelected = selectedNodeId === node.id
  const isRoot = depth === 0

  // Suppress unused variable warning — onUpdateSpan is part of the public API
  // and will be wired up in the drag-and-drop task (Task 12)
  void onUpdateSpan

  if (node.type === 'widget') {
    const definition = node.widgetType ? registry.get(node.widgetType) : undefined
    const value = sampleData
      ? resolveBinding(node.binding, sampleData as Record<string, unknown>)
      : node.binding?.staticValue

    return (
      <div
        className={`tb-builder-widget ${isSelected ? 'tb-selected' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(node.id)
        }}
      >
        <div className="tb-builder-widget-header">
          <span className="tb-builder-widget-type">
            {definition?.name ?? node.widgetType ?? 'Widget'}
          </span>
          {node.binding?.mode === 'property' && (
            <span className="tb-builder-widget-binding">{node.binding.propertyPath}</span>
          )}
          {!isRoot && (
            <button
              className="tb-builder-btn-remove"
              onClick={(e) => {
                e.stopPropagation()
                onRemove(node.id)
              }}
            >
              x
            </button>
          )}
        </div>
        {definition && value !== undefined && (
          <div className="tb-builder-widget-preview">
            <definition.Renderer value={value} config={node.config ?? {}} />
          </div>
        )}
      </div>
    )
  }

  // Container
  const isHorizontal = node.direction === 'horizontal'

  return (
    <div
      className={`tb-builder-container tb-builder-${node.direction} ${isSelected ? 'tb-selected' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(node.id)
      }}
    >
      <div className="tb-builder-container-header">
        <span>
          {isHorizontal ? 'Row' : 'Section'}
          {node.span ? ` (${node.span}/12)` : ''}
        </span>
        {!isRoot && (
          <button
            className="tb-builder-btn-remove"
            onClick={(e) => {
              e.stopPropagation()
              onRemove(node.id)
            }}
          >
            x
          </button>
        )}
      </div>

      <div
        className="tb-builder-children"
        style={
          isHorizontal
            ? {
                display: 'grid',
                gridTemplateColumns: (node.children ?? [])
                  .map((child) => `${child.span ?? 12}fr`)
                  .join(' '),
                gap: '8px',
              }
            : { display: 'flex', flexDirection: 'column', gap: '8px' }
        }
      >
        {(node.children ?? []).map((child, index) => (
          <SortableBuilderItem key={child.id} node={child} index={index} parentId={node.id}>
            <BuilderNode
              node={child}
              registry={registry}
              sampleData={sampleData}
              selectedNodeId={selectedNodeId}
              onSelect={onSelect}
              onAddChild={onAddChild}
              onRemove={onRemove}
              onUpdateSpan={onUpdateSpan}
              depth={depth + 1}
            />
          </SortableBuilderItem>
        ))}
      </div>

      <div className="tb-builder-add-buttons">
        {isHorizontal ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onAddChild(node.id, {
                id: generateId(),
                type: 'container',
                direction: 'vertical',
                span: 6,
                children: [],
              })
            }}
          >
            + Column
          </button>
        ) : (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddChild(node.id, {
                  id: generateId(),
                  type: 'container',
                  direction: 'horizontal',
                  children: [],
                })
              }}
            >
              + Row
            </button>
            {registry.getAll().map((w) => (
              <button
                key={w.type}
                onClick={(e) => {
                  e.stopPropagation()
                  onAddChild(node.id, {
                    id: generateId(),
                    type: 'widget',
                    widgetType: w.type,
                    binding: { ...w.defaultBinding },
                    config: { ...w.defaultConfig },
                  })
                }}
              >
                + {w.name}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
