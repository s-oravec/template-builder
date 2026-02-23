import type { WidgetRendererProps } from '../../core/types'

export function TextRenderer({ value, config }: WidgetRendererProps) {
  if (value == null) return null

  const style: React.CSSProperties = {
    fontSize: config.fontSize ? `${config.fontSize}px` : undefined,
    fontWeight: config.fontWeight,
    fontStyle: config.fontStyle,
    color: config.color,
    textAlign: config.textAlign,
  }

  return <div style={style}>{String(value)}</div>
}
