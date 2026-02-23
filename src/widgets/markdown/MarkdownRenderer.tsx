import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { WidgetRendererProps } from '../../core/types'

export function MarkdownRenderer({ value }: WidgetRendererProps) {
  if (value == null) return null

  return (
    <div className="tb-markdown">
      <Markdown remarkPlugins={[remarkGfm]}>{String(value)}</Markdown>
    </div>
  )
}
