import type { WidgetEditorProps } from '../../core/types'

export function MarkdownEditor({ config, binding, onChange }: WidgetEditorProps) {
  if (binding.mode === 'static') {
    return (
      <div className="tb-widget-editor">
        <label>
          Markdown Content
          <textarea
            rows={6}
            value={binding.staticValue ?? ''}
            onChange={(e) => onChange(config, { ...binding, staticValue: e.target.value })}
          />
        </label>
      </div>
    )
  }

  return <div className="tb-widget-editor">Bound to: {binding.propertyPath}</div>
}
