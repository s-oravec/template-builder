import { useCallback, useRef, useState } from 'react'
import type { LayoutNode, Template } from './types'

export function useTemplateState(initial: Template, onChange: (t: Template) => void) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const pastRef = useRef<Template[]>([])
  const futureRef = useRef<Template[]>([])
  const undoingRef = useRef(false)

  const push = useCallback(
    (next: Template) => {
      if (undoingRef.current) {
        undoingRef.current = false
      } else {
        pastRef.current = [...pastRef.current, initial]
        futureRef.current = []
      }
      onChange(next)
    },
    [initial, onChange]
  )

  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return
    const prev = pastRef.current[pastRef.current.length - 1]
    pastRef.current = pastRef.current.slice(0, -1)
    futureRef.current = [...futureRef.current, initial]
    undoingRef.current = true
    onChange(prev)
  }, [initial, onChange])

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return
    const next = futureRef.current[futureRef.current.length - 1]
    futureRef.current = futureRef.current.slice(0, -1)
    pastRef.current = [...pastRef.current, initial]
    undoingRef.current = true
    onChange(next)
  }, [initial, onChange])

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
      push({ ...initial, root: walk(initial.root) })
    },
    [initial, push]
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
      push({ ...initial, root: walk(initial.root) })
      if (selectedNodeId === nodeId) setSelectedNodeId(null)
    },
    [initial, push, selectedNodeId]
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

      push({ ...initial, root: insertWalk(removedRoot) })
    },
    [initial, push, findNode]
  )

  const selectedNode = selectedNodeId ? findNode(selectedNodeId, initial.root) : null

  const canUndo = pastRef.current.length > 0
  const canRedo = futureRef.current.length > 0

  return {
    selectedNodeId,
    selectedNode,
    setSelectedNodeId,
    updateNode,
    removeNode,
    addChild,
    moveNode,
    undo,
    redo,
    canUndo,
    canRedo,
  }
}
