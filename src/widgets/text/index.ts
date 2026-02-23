import type { WidgetDefinition } from '../../core/types'
import { TextRenderer } from './TextRenderer'
import { TextEditor } from './TextEditor'

export const textWidget: WidgetDefinition = {
  type: 'text',
  name: 'Text',
  category: 'Content',
  Renderer: TextRenderer,
  Editor: TextEditor,
  defaultConfig: { fontSize: 16, fontWeight: 'normal', color: '#000000', textAlign: 'left' },
  defaultBinding: { mode: 'static', staticValue: 'Enter text...' },
}

export { TextRenderer, TextEditor }
