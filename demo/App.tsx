import { useState } from 'react'
import {
  TemplateBuilder,
  PageRenderer,
  createWidgetRegistry,
  registerDefaults,
} from '@template-builder/index'
import type { Template } from '@template-builder/core/types'
import { sampleData } from './sampleData'
import { sampleTemplate } from './sampleTemplates'

const registry = createWidgetRegistry()
registerDefaults(registry)

export default function App() {
  const [template, setTemplate] = useState<Template>(sampleTemplate)
  const [view, setView] = useState<'split' | 'builder' | 'preview'>('split')

  return (
    <div style={{ padding: '16px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '20px' }}>Template Builder</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
          <button onClick={() => setView('builder')} style={{ fontWeight: view === 'builder' ? 'bold' : 'normal' }}>
            Builder
          </button>
          <button onClick={() => setView('split')} style={{ fontWeight: view === 'split' ? 'bold' : 'normal' }}>
            Split
          </button>
          <button onClick={() => setView('preview')} style={{ fontWeight: view === 'preview' ? 'bold' : 'normal' }}>
            Preview
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        {(view === 'split' || view === 'builder') && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: '14px', color: '#999', marginTop: 0 }}>BUILDER</h2>
            <TemplateBuilder
              template={template}
              onChange={setTemplate}
              registry={registry}
              sampleData={sampleData}
            />
          </div>
        )}
        {(view === 'split' || view === 'preview') && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: '14px', color: '#999', marginTop: 0 }}>PREVIEW</h2>
            <div style={{ border: '1px solid #e0e0e0', borderRadius: '8px', padding: '24px' }}>
              <PageRenderer template={template} data={sampleData} registry={registry} />
            </div>
          </div>
        )}
      </div>

      <details style={{ marginTop: '24px' }}>
        <summary style={{ cursor: 'pointer', color: '#999' }}>Template JSON</summary>
        <pre style={{ fontSize: '11px', background: '#f5f5f5', padding: '12px', borderRadius: '4px', overflow: 'auto' }}>
          {JSON.stringify(template, null, 2)}
        </pre>
      </details>
    </div>
  )
}
