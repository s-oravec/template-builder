import { useCallback, useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import YAML from 'yaml'
import {
  TemplateBuilder,
  PageRenderer,
  createWidgetRegistry,
  registerDefaults,
  useUndoRedo,
} from '@template-builder/index'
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

function smartParse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return YAML.parse(text)
  }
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
  const {
    value: template,
    set: setTemplate,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoRedo<Template>(sampleTemplate)
  const [data, setData] = useState<Record<string, unknown>>(initialSampleData)
  const [dataError, setDataError] = useState<string | null>(null)
  const [view, setView] = useState<'split' | 'builder' | 'preview'>('split')
  const [showEditor, setShowEditor] = useState(true)
  const [editorTab, setEditorTab] = useState<'data' | 'template'>('data')
  const [format, setFormat] = useState<Format>('yaml')
  const dataEditorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [splitRatio, setSplitRatio] = useState(0.6)
  const bodyRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const monacoTheme = resolved === 'dark' ? 'tb-dark' : 'vs'

  const handleEditorWillMount = useCallback((monaco: any) => {
    monaco.editor.defineTheme('tb-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1a1d27',
        'editor.foreground': '#e4e5e9',
        'editor.lineHighlightBackground': '#2a2d3a',
        'editor.selectionBackground': '#818cf840',
        'editorLineNumber.foreground': '#5f6370',
        'editorCursor.foreground': '#818cf8',
      },
    })
  }, [])

  const handleDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    draggingRef.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    const onMouseMove = (e: MouseEvent) => {
      if (!bodyRef.current) return
      const rect = bodyRef.current.getBoundingClientRect()
      const ratio = (e.clientX - rect.left) / rect.width
      setSplitRatio(Math.min(0.7, Math.max(0.3, ratio)))
    }

    const onMouseUp = () => {
      draggingRef.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }, [])

  const handleDataChange = useCallback((value: string | undefined) => {
    if (!value) return
    if (dataEditorTimerRef.current) clearTimeout(dataEditorTimerRef.current)
    dataEditorTimerRef.current = setTimeout(() => {
      try {
        const parsed = smartParse(value)
        setData(parsed as Record<string, unknown>)
        setDataError(null)
      } catch (e) {
        setDataError((e as Error).message)
      }
    }, 400)
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Template Builder</h1>
        <div className="undo-redo">
          <button
            disabled={!canUndo}
            onClick={undo}
            title="Undo (Ctrl+Z)"
          >
            &#x21A9;
          </button>
          <button
            disabled={!canRedo}
            onClick={redo}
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
        <button
          className={`code-toggle ${showEditor ? 'active' : ''}`}
          onClick={() => setShowEditor(e => !e)}
          title="Toggle editor panel"
        >
          &lt;/&gt;
        </button>
        <div className="seg-toggle theme-toggle">
          {(['light', 'system', 'dark'] as const).map((t) => (
            <button key={t} className={theme === t ? 'active' : ''} onClick={() => setTheme(t)}>
              {themeIcons[t]}
            </button>
          ))}
        </div>
      </header>

      <div className="app-body" ref={bodyRef}>
        <div className="panels" style={showEditor ? { flex: `0 0 ${splitRatio * 100}%` } : undefined}>
          {(view === 'split' || view === 'builder') && (
            <div className="panel panel-builder">
              <div className="panel-label">Builder</div>
              <TemplateBuilder
                template={template}
                onChange={setTemplate}
                registry={registry}
                sampleData={data}
                onUndo={undo}
                onRedo={redo}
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

        {showEditor && (
          <>
            <div className="divider" onMouseDown={handleDividerMouseDown}>
              <div className="divider-dots" />
            </div>
            <div className="editor-panel">
              <div className="editor-panel-toolbar">
                <div className="seg-toggle">
                  <button
                    className={editorTab === 'data' ? 'active' : ''}
                    onClick={() => setEditorTab('data')}
                  >
                    Data
                  </button>
                  <button
                    className={editorTab === 'template' ? 'active' : ''}
                    onClick={() => setEditorTab('template')}
                  >
                    Template
                  </button>
                </div>
                <FormatSwitch value={format} onChange={setFormat} />
              </div>
              {editorTab === 'data' && dataError && (
                <div className="editor-error">{dataError}</div>
              )}
              <div className="editor-panel-body">
                {editorTab === 'data' ? (
                  <Editor
                    key={`data-${format}`}
                    height="100%"
                    theme={monacoTheme}
                    beforeMount={handleEditorWillMount}
                    defaultLanguage={format === 'yaml' ? 'yaml' : 'json'}
                    defaultValue={serialize(data, format)}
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
                ) : (
                  <Editor
                    height="100%"
                    theme={monacoTheme}
                    beforeMount={handleEditorWillMount}
                    language={format === 'yaml' ? 'yaml' : 'json'}
                    value={serialize(template, format)}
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
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
