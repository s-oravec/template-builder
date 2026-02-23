import { useCallback, useState } from 'react'
import type { LayoutNode, Template } from './types'

export function useTemplateState(initial: Template, onChange: (t: Template) => void) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const findNode = useCallback(
    (nodeId: string, root: LayoutNode): LayoutNode | null => {
      if (root.id === nodeId) return root
      for (const child of root.children ?? []) {
        const found = findNode(nodeId, child)
        if (found) return found
      }
      return null
    },
    []
  )

  const updateNode = useCallback(
    (nodeId: string, updater: (node: LayoutNode) => LayoutNode) => {
      const walk = (node: LayoutNode): LayoutNode => {
        if (node.id === nodeId) return updater(node)
        if (node.children) {
          return { ...node, children: node.children.map(walk) }
        }
        return node
      }
      onChange({ ...initial, root: walk(initial.root) })
    },
    [initial, onChange]
  )

  const removeNode = useCallback(
    (nodeId: string) => {
      const walk = (node: LayoutNode): LayoutNode => {
        if (node.children) {
          return {
            ...node,
            children: node.children.filter((c) => c.id !== nodeId).map(walk),
          }
        }
        return node
      }
      onChange({ ...initial, root: walk(initial.root) })
      if (selectedNodeId === nodeId) setSelectedNodeId(null)
    },
    [initial, onChange, selectedNodeId]
  )

  const addChild = useCallback(
    (parentId: string, child: LayoutNode) => {
      updateNode(parentId, (node) => ({
        ...node,
        children: [...(node.children ?? []), child],
      }))
    },
    [updateNode]
  )

  const selectedNode = selectedNodeId ? findNode(selectedNodeId, initial.root) : null

  return {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
  }
}
