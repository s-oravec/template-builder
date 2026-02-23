import type { WidgetDefinition } from '../../core/types'
import { MarkdownRenderer } from './MarkdownRenderer'
import { MarkdownEditor } from './MarkdownEditor'

export const markdownWidget: WidgetDefinition = {
  type: 'markdown',
  name: 'Markdown',
  category: 'Content',
  Renderer: MarkdownRenderer,
  Editor: MarkdownEditor,
  defaultConfig: {},
  defaultBinding: { mode: 'static', staticValue: '# Heading\n\nSome **markdown** content.' },
}

export { MarkdownRenderer, MarkdownEditor }
