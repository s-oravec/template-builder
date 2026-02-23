import { useState, useRef, useEffect } from 'react'
import type { WidgetDefinition } from './types'

interface AddWidgetMenuProps {
  widgets: WidgetDefinition[]
  onSelect: (widget: WidgetDefinition) => void
}

export function AddWidgetMenu({ widgets, onSelect }: AddWidgetMenuProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      searchRef.current?.focus()
    } else {
      setSearch('')
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const filtered = widgets.filter(
    (w) => w.name.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = new Map<string, WidgetDefinition[]>()
  for (const w of filtered) {
    const cat = w.category ?? 'Other'
    if (!grouped.has(cat)) grouped.set(cat, [])
    grouped.get(cat)!.push(w)
  }

  return (
    <div className="tb-add-menu" ref={menuRef}>
      <button
        className="tb-add-menu-trigger"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
      >
        + Add
      </button>
      {open && (
        <div className="tb-add-menu-popover">
          <input
            ref={searchRef}
            className="tb-add-menu-search"
            type="text"
            placeholder="Search widgets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
          {filtered.length === 0 ? (
            <div className="tb-add-menu-empty">No widgets found</div>
          ) : (
            Array.from(grouped.entries()).map(([category, items]) => (
              <div key={category}>
                <div className="tb-add-menu-category">{category}</div>
                {items.map((w) => (
                  <button
                    key={w.type}
                    className="tb-add-menu-item"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelect(w)
                      setOpen(false)
                    }}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
