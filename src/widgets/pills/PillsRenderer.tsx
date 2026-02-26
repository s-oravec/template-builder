import type { WidgetRendererProps } from '../../core/types'

export function PillsRenderer({ value, config }: WidgetRendererProps) {
  if (!Array.isArray(value) || value.length === 0) return null

  return (
    <div className="tb-pills" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
      {value.map((item, i) => (
        <span
          key={i}
          className="tb-pill"
          style={{
            display: 'inline-block',
            padding: '2px 10px',
            borderRadius: '12px',
            fontSize: '13px',
            background: config.background || undefined,
            color: config.color || undefined,
          }}
        >
          {String(item)}
        </span>
      ))}
    </div>
  )
}
