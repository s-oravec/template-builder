import { useCallback, useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import YAML from 'yaml'
import {
  TemplateBuilder,
  PageRenderer,
  createWidgetRegistry,
  registerDefaults,
} from '@template-builder/index'
import type { TemplateBuilderHandle } from '@template-builder/core/TemplateBuilder'
import type { Template } from '@template-builder/core/types'
import { sampleData as initialSampleData } from './sampleData'
import { sampleTemplate } from './sampleTemplates'
import './demo.css'

const registry = createWidgetRegistry()
registerDefaults(registry)

type Format = 'json' | 'yaml'
type Theme = 'light' | 'dark' | 'system'

function serialize(value: unknown, format: Format): string {
  return format === 'yaml' ? YAML.stringify(value) : JSON.stringify(value, null, 2)
}

function deserialize(text: string, format: Format): unknown {
  return format === 'yaml' ? YAML.parse(text) : JSON.parse(text)
}

function getResolvedTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('tb-theme') as Theme | null
    return stored ?? 'system'
  })
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => getResolvedTheme(theme))

  useEffect(() => {
    localStorage.setItem('tb-theme', theme)
    const update = () => setResolved(getResolvedTheme(theme))
    update()

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener('change', update)
      return () => mq.removeEventListener('change', update)
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolved)
  }, [resolved])

  return { theme, resolved, setTheme }
}

const themeIcons: Record<Theme, string> = { light: '\u2600', dark: '\u263E', system: '\u25D1' }

function FormatSwitch({ value, onChange }: { value: Format; onChange: (f: Format) => void }) {
  return (
    <span className="format-switch">
      <button className={value === 'json' ? 'active' : ''} onClick={() => onChange('json')}>
        JSON
      </button>
      <button className={value === 'yaml' ? 'active' : ''} onClick={() => onChange('yaml')}>
        YAML
      </button>
    </span>
  )
}

export default function App() {
  const { theme, resolved, setTheme } = useTheme()
  const builderRef = useRef<TemplateBuilderHandle>(null)
  const [template, setTemplate] = useState<Template>(sampleTemplate)
  const [data, setData] = useState<Record<string, unknown>>(initialSampleData)
  const [dataError, setDataError] = useState<string | null>(null)
  const [view, setView] = useState<'split' | 'builder' | 'preview'>('split')
  const [dataFormat, setDataFormat] = useState<Format>('yaml')
  const [templateFormat, setTemplateFormat] = useState<Format>('yaml')
  const dataEditorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const monacoTheme = resolved === 'dark' ? 'vs-dark' : 'vs'

  const handleDataChange = useCallback((value: string | undefined) => {
    if (!value) return
    if (dataEditorTimerRef.current) clearTimeout(dataEditorTimerRef.current)
    dataEditorTimerRef.current = setTimeout(() => {
      try {
        const parsed = deserialize(value, dataFormat)
        setData(parsed as Record<string, unknown>)
        setDataError(null)
      } catch (e) {
        setDataError((e as Error).message)
      }
    }, 400)
  }, [dataFormat])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Template Builder</h1>
        <div className="undo-redo">
          <button
            disabled={!builderRef.current?.canUndo}
            onClick={() => builderRef.current?.undo()}
            title="Undo (Ctrl+Z)"
          >
            &#x21A9;
          </button>
          <button
            disabled={!builderRef.current?.canRedo}
            onClick={() => builderRef.current?.redo()}
            title="Redo (Ctrl+Shift+Z)"
          >
            &#x21AA;
          </button>
        </div>
        <div className="seg-toggle view-toggle">
          <button className={view === 'builder' ? 'active' : ''} onClick={() => setView('builder')}>
            Builder
          </button>
          <button className={view === 'split' ? 'active' : ''} onClick={() => setView('split')}>
            Split
          </button>
          <button className={view === 'preview' ? 'active' : ''} onClick={() => setView('preview')}>
            Preview
          </button>
        </div>
        <div className="seg-toggle theme-toggle">
          {(['light', 'system', 'dark'] as const).map((t) => (
            <button key={t} className={theme === t ? 'active' : ''} onClick={() => setTheme(t)}>
              {themeIcons[t]}
            </button>
          ))}
        </div>
      </header>

      <div className="panels">
        {(view === 'split' || view === 'builder') && (
          <div className="panel">
            <div className="panel-label">Builder</div>
            <TemplateBuilder
              ref={builderRef}
              template={template}
              onChange={setTemplate}
              registry={registry}
              sampleData={data}
            />
          </div>
        )}
        {(view === 'split' || view === 'preview') && (
          <div className="panel">
            <div className="panel-label">Preview</div>
            <div className="preview-card">
              <PageRenderer template={template} data={data} registry={registry} />
            </div>
          </div>
        )}
      </div>

      <details className="editor-toggle">
        <summary>Data</summary>
        <div className="editor-body">
          <div className="editor-toolbar">
            <span className="editor-badge">editable</span>
            <FormatSwitch value={dataFormat} onChange={setDataFormat} />
          </div>
          {dataError && <div className="editor-error">{dataError}</div>}
          <Editor
            key={`data-${dataFormat}`}
            height="400px"
            theme={monacoTheme}
            defaultLanguage={dataFormat === 'yaml' ? 'yaml' : 'json'}
            defaultValue={serialize(data, dataFormat)}
            onChange={handleDataChange}
            options={{
              minimap: { enabled: false },
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 12 },
            }}
          />
        </div>
      </details>

      <details className="editor-toggle">
        <summary>Template</summary>
        <div className="editor-body">
          <div className="editor-toolbar">
            <span className="editor-badge">read-only</span>
            <FormatSwitch value={templateFormat} onChange={setTemplateFormat} />
          </div>
          <Editor
            height="400px"
            theme={monacoTheme}
            language={templateFormat === 'yaml' ? 'yaml' : 'json'}
            value={serialize(template, templateFormat)}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 12 },
            }}
          />
        </div>
      </details>
    </div>
  )
}
