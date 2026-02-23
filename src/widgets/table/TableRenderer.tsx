import type { WidgetRendererProps } from '../../core/types'

interface ColumnDef {
  header: string
  propertyKey: string
}

export function TableRenderer({ value, config }: WidgetRendererProps) {
  if (!Array.isArray(value) || value.length === 0) return null

  const columns: ColumnDef[] =
    config.columns && config.columns.length > 0
      ? config.columns
      : Object.keys(value[0]).map((key) => ({ header: key, propertyKey: key }))

  return (
    <table className="tb-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.propertyKey}
              style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #ddd' }}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {value.map((row: any, i: number) => (
          <tr key={i}>
            {columns.map((col) => (
              <td key={col.propertyKey} style={{ padding: '8px', borderBottom: '1px solid #eee' }}>
                {row[col.propertyKey] != null ? String(row[col.propertyKey]) : ''}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
