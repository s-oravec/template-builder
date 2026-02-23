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

  const moveNode = useCallback(
    (nodeId: string, newParentId: string, newIndex: number) => {
      // Safety-net: validate the move is structurally valid
      const targetParent = findNode(newParentId, initial.root)
      const movingNode = findNode(nodeId, initial.root)
      if (!targetParent || !movingNode) return
      if (targetParent.type === 'widget') return
      if (targetParent.direction === 'horizontal') {
        if (movingNode.type !== 'container' || movingNode.direction !== 'vertical') return
      }
      if (targetParent.direction === 'vertical') {
        const isHorizontalContainer =
          movingNode.type === 'container' && movingNode.direction === 'horizontal'
        const isWidget = movingNode.type === 'widget'
        if (!isHorizontalContainer && !isWidget) return
      }

      let removedNode: LayoutNode | null = null

      const removeWalk = (node: LayoutNode): LayoutNode => {
        if (node.children) {
          const child = node.children.find((c) => c.id === nodeId)
          if (child) removedNode = child
          return {
            ...node,
            children: node.children.filter((c) => c.id !== nodeId).map(removeWalk),
          }
        }
        return node
      }

      const removedRoot = removeWalk(initial.root)
      if (!removedNode) return

      const insertWalk = (node: LayoutNode): LayoutNode => {
        if (node.id === newParentId) {
          const newChildren = [...(node.children ?? [])]
          newChildren.splice(newIndex, 0, removedNode!)
          return { ...node, children: newChildren }
        }
        if (node.children) {
          return { ...node, children: node.children.map(insertWalk) }
        }
        return node
      }

      onChange({ ...initial, root: insertWalk(removedRoot) })
    },
    [initial, onChange, findNode]
  )

  const selectedNode = selectedNodeId ? findNode(selectedNodeId, initial.root) : null

  return {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
    moveNode,
  }
}
