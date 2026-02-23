import { useCallback, useRef, useState } from 'react'

export function useUndoRedo<T>(initial: T) {
  const [value, setValue] = useState(initial)
  const [past, setPast] = useState<T[]>([])
  const [future, setFuture] = useState<T[]>([])

  // Track the latest value in a ref so push/undo/redo always see
  // the current value without needing it in their dependency arrays.
  const valueRef = useRef(value)
  valueRef.current = value

  const push = useCallback((next: T) => {
    setPast((p) => [...p, valueRef.current])
    setFuture([])
    setValue(next)
  }, [])

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p
      const prev = p[p.length - 1]
      setFuture((f) => [...f, valueRef.current])
      setValue(prev)
      return p.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f
      const next = f[f.length - 1]
      setPast((p) => [...p, valueRef.current])
      setValue(next)
      return f.slice(0, -1)
    })
  }, [])

  return {
    value,
    set: push,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  }
}
