import type { WidgetEditorProps } from '../../core/types'

interface ColumnDef {
  header: string
  propertyKey: string
}

export function TableEditor({ config, binding, onChange }: WidgetEditorProps) {
  const columns: ColumnDef[] = config.columns ?? []

  const addColumn = () => {
    onChange({ ...config, columns: [...columns, { header: 'New Column', propertyKey: '' }] }, binding)
  }

  const updateColumn = (index: number, field: keyof ColumnDef, value: string) => {
    const updated = columns.map((col, i) => (i === index ? { ...col, [field]: value } : col))
    onChange({ ...config, columns: updated }, binding)
  }

  const removeColumn = (index: number) => {
    onChange({ ...config, columns: columns.filter((_, i) => i !== index) }, binding)
  }

  return (
    <div className="tb-widget-editor">
      <strong>Columns</strong>
      {columns.map((col, i) => (
        <div key={i} style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
          <input
            placeholder="Header"
            value={col.header}
            onChange={(e) => updateColumn(i, 'header', e.target.value)}
          />
          <input
            placeholder="Property key"
            value={col.propertyKey}
            onChange={(e) => updateColumn(i, 'propertyKey', e.target.value)}
          />
          <button onClick={() => removeColumn(i)}>x</button>
        </div>
      ))}
      <button onClick={addColumn} style={{ marginTop: '4px' }}>+ Add Column</button>
    </div>
  )
}
