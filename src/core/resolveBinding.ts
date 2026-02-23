import type { WidgetBinding } from './types'

export function resolveBinding(
  binding: WidgetBinding | undefined,
  data: Record<string, any>
): any {
  if (!binding) return undefined

  if (binding.mode === 'static') {
    return binding.staticValue
  }

  if (binding.mode === 'property' && binding.propertyPath) {
    const parts = binding.propertyPath.split('.')
    let current: any = data
    for (const part of parts) {
      if (current == null || typeof current !== 'object') return undefined
      current = current[part]
    }
    return current
  }

  return undefined
}
