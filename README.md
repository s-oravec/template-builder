# @template-builder/core

React component library for building and rendering data-driven page templates. Provides a drag-and-drop template builder and a read-only page renderer, both driven by a JSON template structure and a pluggable widget registry.

## Installation

```bash
npm install @template-builder/core
```

Peer dependencies — your app must already have these:

```bash
npm install react react-dom
```

Supports React 18 and 19.

## Quick Start

```tsx
import {
  TemplateBuilder,
  PageRenderer,
  createWidgetRegistry,
  registerDefaults,
  useUndoRedo,
} from '@template-builder/core'
import '@template-builder/core/styles.css'

const registry = createWidgetRegistry()
registerDefaults(registry) // registers text, markdown, pills, table

function App() {
  const { value: template, set: setTemplate, undo, redo, canUndo, canRedo } =
    useUndoRedo(myTemplate)
  const data = { user: { name: 'Alice', tags: ['admin', 'editor'] } }

  return (
    <>
      {/* Drag-and-drop editor */}
      <TemplateBuilder
        template={template}
        onChange={setTemplate}
        registry={registry}
        sampleData={data}
        onUndo={undo}
        onRedo={redo}
      />

      {/* Read-only output */}
      <PageRenderer template={template} data={data} registry={registry} />
    </>
  )
}
```

## Core Concepts

### Templates

A template is a tree of layout nodes:

```ts
interface Template {
  id: string
  name: string
  root: LayoutNode
}
```

### Layout Nodes

Each node is either a **container** (holds children) or a **widget** (renders content):

```ts
interface LayoutNode {
  id: string
  type: 'container' | 'widget'

  // Container properties
  direction?: 'vertical' | 'horizontal'
  children?: LayoutNode[]

  // Grid span (1–12), used when parent is horizontal
  span?: number

  // Widget properties
  widgetType?: string
  binding?: WidgetBinding
  config?: Record<string, any>
}
```

Containers can be nested to create complex layouts. Horizontal containers use a 12-column fractional grid — each child's `span` controls its relative width.

### Data Binding

Widgets get their display value through bindings:

```ts
interface WidgetBinding {
  mode: 'static' | 'property'
  propertyPath?: string   // dot-path into data, e.g. "user.name"
  staticValue?: any       // literal value
}
```

- **`static`** — uses `staticValue` directly
- **`property`** — resolves `propertyPath` against the data object at render time

You can also resolve bindings manually:

```ts
import { resolveBinding } from '@template-builder/core'

const value = resolveBinding({ mode: 'property', propertyPath: 'user.name' }, data)
// => 'Alice'
```

## Components

### `<TemplateBuilder>`

Interactive drag-and-drop editor for templates.

```tsx
<TemplateBuilder
  template={template}       // current template state
  onChange={setTemplate}     // called on every edit
  registry={registry}       // widget registry
  sampleData={data}         // optional — enables live preview and property autocomplete
  onUndo={() => {}}         // optional — called on Ctrl+Z
  onRedo={() => {}}         // optional — called on Ctrl+Shift+Z
/>
```

Features:
- Drag-and-drop reordering via `@dnd-kit`
- Add containers (vertical/horizontal) and widgets via menu
- Inline widget settings panel (binding mode, config, span)
- Live preview of widgets with sample data
- Keyboard shortcuts for undo/redo (when `onUndo`/`onRedo` are provided)

### `<PageRenderer>`

Read-only renderer that outputs the template with real data.

```tsx
<PageRenderer
  template={template}   // the template to render
  data={data}           // data object for property bindings
  registry={registry}   // widget registry
/>
```

Property-bound widgets are automatically hidden when their data path resolves to `undefined`.

## Widget Registry

The registry maps widget type strings to their renderer/editor components.

```ts
import { createWidgetRegistry, registerDefaults } from '@template-builder/core'

const registry = createWidgetRegistry()
registerDefaults(registry)  // text, markdown, pills, table
```

### Built-in Widgets

| Type | Category | Value type | Config options |
|------|----------|-----------|----------------|
| `text` | Content | `string` | `fontSize`, `fontWeight`, `color`, `textAlign` |
| `markdown` | Content | `string` (markdown) | — |
| `pills` | Display | `string[]` | `background`, `color` |
| `table` | Data | `object[]` | `columns` |

You can also register them individually:

```ts
import { textWidget, markdownWidget, pillsWidget, tableWidget } from '@template-builder/core'

registry.register(textWidget)
registry.register(markdownWidget)
```

### Custom Widgets

Implement the `WidgetDefinition` interface:

```ts
import type { WidgetDefinition, WidgetRendererProps, WidgetEditorProps } from '@template-builder/core'

function ChartRenderer({ value, config }: WidgetRendererProps) {
  return <div>Chart: {JSON.stringify(value)}</div>
}

function ChartEditor({ config, binding, onChange, availableProperties }: WidgetEditorProps) {
  return (
    <label>
      Chart type
      <select
        value={config.chartType ?? 'bar'}
        onChange={(e) => onChange({ ...config, chartType: e.target.value }, binding)}
      >
        <option value="bar">Bar</option>
        <option value="line">Line</option>
      </select>
    </label>
  )
}

const chartWidget: WidgetDefinition = {
  type: 'chart',
  name: 'Chart',
  category: 'Visualization',
  Renderer: ChartRenderer,
  Editor: ChartEditor,
  defaultConfig: { chartType: 'bar' },
  defaultBinding: { mode: 'property', propertyPath: '' },
}

registry.register(chartWidget)
```

**Renderer** receives:
- `value` — the resolved binding value (static or from data)
- `config` — widget-specific configuration

**Editor** receives:
- `config` — current widget config
- `binding` — current binding (`mode`, `propertyPath`, `staticValue`)
- `onChange(config, binding)` — call to update both
- `availableProperties` — list of dot-paths from sample data (for autocomplete)

## Hooks

### `useUndoRedo<T>(initial)`

Generic undo/redo state manager. Wraps any value with history tracking.

```ts
const { value, set, undo, redo, canUndo, canRedo } = useUndoRedo(initialTemplate)
```

| Property | Type | Description |
|----------|------|-------------|
| `value` | `T` | Current value |
| `set` | `(next: T) => void` | Push a new value (clears redo stack) |
| `undo` | `() => void` | Revert to previous value |
| `redo` | `() => void` | Re-apply last undone value |
| `canUndo` | `boolean` | Whether undo stack is non-empty |
| `canRedo` | `boolean` | Whether redo stack is non-empty |

## Styling

The library ships a single CSS file with all component styles. Import it once:

```ts
import '@template-builder/core/styles.css'
```

### Design Tokens

All components are styled via 7 CSS custom properties with built-in light-mode fallbacks:

| Token | Purpose | Default |
|-------|---------|---------|
| `--bg` | Page/panel background | `#f4f5f9` |
| `--surface` | Card/widget background | `#fff` |
| `--text` | Primary text color | `#1a1a2e` |
| `--dim` | Secondary/muted text | `#9ca3af` |
| `--border` | Borders and dividers | `#e2e4eb` |
| `--accent` | Interactive highlights | `#6366f1` |
| `--danger` | Destructive actions | `#ef4444` |

### Theming

Override the tokens on a parent element to theme all nested components:

```css
/* Dark theme */
[data-theme="dark"] {
  --bg: #0f0f1a;
  --surface: #1a1a2e;
  --text: #e2e4eb;
  --dim: #6b7280;
  --border: #2d2d44;
  --accent: #818cf8;
  --danger: #f87171;
}
```

Works with any theming approach — CSS classes, `data-*` attributes, media queries:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f0f1a;
    --surface: #1a1a2e;
    /* ... */
  }
}
```

### CSS Class Prefixes

All library classes are prefixed with `tb-` to avoid collisions:

- `.tb-builder` — builder root
- `.tb-builder-canvas` — drag-and-drop area
- `.tb-builder-sidebar` — settings panel
- `.tb-builder-container` / `.tb-builder-widget` — node elements
- `.tb-page` — renderer root
- `.tb-table`, `.tb-pills`, `.tb-markdown` — widget output

## Template JSON Structure

Templates are plain JSON — store them in a database, file, or API:

```json
{
  "id": "report-1",
  "name": "User Report",
  "root": {
    "id": "root",
    "type": "container",
    "direction": "vertical",
    "children": [
      {
        "id": "heading",
        "type": "widget",
        "widgetType": "text",
        "binding": { "mode": "static", "staticValue": "User Report" },
        "config": { "fontSize": 24, "fontWeight": "bold" }
      },
      {
        "id": "cols",
        "type": "container",
        "direction": "horizontal",
        "children": [
          {
            "id": "name",
            "type": "widget",
            "widgetType": "text",
            "span": 6,
            "binding": { "mode": "property", "propertyPath": "user.name" },
            "config": { "fontSize": 16 }
          },
          {
            "id": "tags",
            "type": "widget",
            "widgetType": "pills",
            "span": 6,
            "binding": { "mode": "property", "propertyPath": "user.tags" },
            "config": { "background": "#e0e0e0", "color": "#333" }
          }
        ]
      }
    ]
  }
}
```

## TypeScript

All types are exported:

```ts
import type {
  Template,
  LayoutNode,
  WidgetBinding,
  WidgetDefinition,
  WidgetRendererProps,
  WidgetEditorProps,
  WidgetRegistry,
} from '@template-builder/core'
```

## License

MIT
