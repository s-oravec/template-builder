import type { WidgetDefinition } from '../../core/types'
import { TableRenderer } from './TableRenderer'
import { TableEditor } from './TableEditor'

export const tableWidget: WidgetDefinition = {
  type: 'table',
  name: 'Table',
  category: 'Data',
  Renderer: TableRenderer,
  Editor: TableEditor,
  defaultConfig: { columns: [] },
  defaultBinding: { mode: 'static', staticValue: [{ col1: 'value1', col2: 'value2' }] },
}

export { TableRenderer, TableEditor }
