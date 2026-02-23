import type { WidgetEditorProps } from '../../core/types'

export function TextEditor({ config, binding, onChange }: WidgetEditorProps) {
  const update = (key: string, value: any) => {
    onChange({ ...config, [key]: value }, binding)
  }

  return (
    <div className="tb-widget-editor">
      <label>
        Font Size
        <input
          type="number"
          value={config.fontSize ?? 16}
          onChange={(e) => update('fontSize', Number(e.target.value))}
        />
      </label>
      <label>
        Font Weight
        <select value={config.fontWeight ?? 'normal'} onChange={(e) => update('fontWeight', e.target.value)}>
          <option value="normal">Normal</option>
          <option value="bold">Bold</option>
          <option value="lighter">Light</option>
        </select>
      </label>
      <label>
        Color
        <input type="color" value={config.color ?? '#000000'} onChange={(e) => update('color', e.target.value)} />
      </label>
      <label>
        Align
        <select value={config.textAlign ?? 'left'} onChange={(e) => update('textAlign', e.target.value)}>
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </label>
    </div>
  )
}
