import type { WidgetEditorProps } from '../../core/types'

export function PillsEditor({ config, binding, onChange }: WidgetEditorProps) {
  const update = (key: string, value: any) => {
    onChange({ ...config, [key]: value }, binding)
  }

  return (
    <div className="tb-widget-editor">
      <label>
        Background
        <input type="color" value={config.background ?? '#e0e0e0'} onChange={(e) => update('background', e.target.value)} />
      </label>
      <label>
        Text Color
        <input type="color" value={config.color ?? '#333333'} onChange={(e) => update('color', e.target.value)} />
      </label>
    </div>
  )
}
