import type { LayoutNode, WidgetBinding } from './types'
import type { WidgetRegistry } from './WidgetRegistry'

interface WidgetSettingsPanelProps {
  node: LayoutNode
  registry: WidgetRegistry
  availableProperties?: string[]
  onUpdate: (nodeId: string, updater: (n: LayoutNode) => LayoutNode) => void
  onClose: () => void
}

export function WidgetSettingsPanel({
  node,
  registry,
  availableProperties,
  onUpdate,
  onClose,
}: WidgetSettingsPanelProps) {
  if (node.type === 'container') {
    return (
      <div className="tb-settings-panel">
        <div className="tb-settings-header">
          <h3>Container Settings</h3>
          <button className="tb-builder-btn-remove" onClick={onClose}>x</button>
        </div>
        {node.span != null && (
          <label>
            Span (1-12)
            <input
              type="number"
              min={1}
              max={12}
              value={node.span}
              onChange={(e) => {
                const span = Math.max(1, Math.min(12, Number(e.target.value)))
                onUpdate(node.id, (n) => ({ ...n, span }))
              }}
            />
          </label>
        )}
        <label>
          Direction
          <select
            value={node.direction ?? 'vertical'}
            onChange={(e) =>
              onUpdate(node.id, (n) => ({
                ...n,
                direction: e.target.value as 'vertical' | 'horizontal',
              }))
            }
          >
            <option value="vertical">Vertical (Column)</option>
            <option value="horizontal">Horizontal (Row)</option>
          </select>
        </label>
      </div>
    )
  }

  const definition = node.widgetType ? registry.get(node.widgetType) : undefined
  if (!definition) return <div className="tb-settings-panel">Unknown widget type</div>

  const binding = node.binding ?? definition.defaultBinding
  const config = node.config ?? definition.defaultConfig

  return (
    <div className="tb-settings-panel">
      <div className="tb-settings-header">
        <h3>{definition.name} Settings</h3>
        <button className="tb-builder-btn-remove" onClick={onClose}>x</button>
      </div>

      {/* Binding mode */}
      <label>
        Mode
        <select
          value={binding.mode}
          onChange={(e) => {
            const mode = e.target.value as 'static' | 'property'
            const newBinding: WidgetBinding =
              mode === 'static'
                ? { mode: 'static', staticValue: definition.defaultBinding.staticValue }
                : { mode: 'property', propertyPath: '' }
            onUpdate(node.id, (n) => ({ ...n, binding: newBinding }))
          }}
        >
          <option value="static">Static</option>
          <option value="property">Property</option>
        </select>
      </label>

      {binding.mode === 'static' && (
        <label>
          Static Value
          <textarea
            rows={3}
            value={
              typeof binding.staticValue === 'string'
                ? binding.staticValue
                : JSON.stringify(binding.staticValue ?? '', null, 2)
            }
            onChange={(e) => {
              let value: unknown = e.target.value
              try {
                value = JSON.parse(e.target.value)
              } catch {
                // keep as string
              }
              onUpdate(node.id, (n) => ({
                ...n,
                binding: { ...binding, staticValue: value },
              }))
            }}
          />
        </label>
      )}

      {binding.mode === 'property' && (
        <label>
          Property Path
          {availableProperties && availableProperties.length > 0 ? (
            <select
              value={binding.propertyPath ?? ''}
              onChange={(e) =>
                onUpdate(node.id, (n) => ({
                  ...n,
                  binding: { ...binding, propertyPath: e.target.value },
                }))
              }
            >
              <option value="">-- select --</option>
              {availableProperties.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={binding.propertyPath ?? ''}
              onChange={(e) =>
                onUpdate(node.id, (n) => ({
                  ...n,
                  binding: { ...binding, propertyPath: e.target.value },
                }))
              }
            />
          )}
        </label>
      )}

      {/* Widget-specific editor */}
      <definition.Editor
        config={config}
        binding={binding}
        onChange={(newConfig, newBinding) =>
          onUpdate(node.id, (n) => ({ ...n, config: newConfig, binding: newBinding }))
        }
        availableProperties={availableProperties}
      />
    </div>
  )
}
