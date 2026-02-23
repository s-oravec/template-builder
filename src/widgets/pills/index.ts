import type { WidgetDefinition } from '../../core/types'
import { PillsRenderer } from './PillsRenderer'
import { PillsEditor } from './PillsEditor'

export const pillsWidget: WidgetDefinition = {
  type: 'pills',
  name: 'Pills',
  category: 'Display',
  Renderer: PillsRenderer,
  Editor: PillsEditor,
  defaultConfig: { background: '#e0e0e0', color: '#333333' },
  defaultBinding: { mode: 'static', staticValue: ['Tag 1', 'Tag 2'] },
}

export { PillsRenderer, PillsEditor }
