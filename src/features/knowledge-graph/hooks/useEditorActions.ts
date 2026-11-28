import { useReactFlow } from '@xyflow/react'
import { useMemo } from 'react'
import { toast } from 'sonner'
import type { NodeKind } from '@/types/graph'
import { useEditorStore } from '../store/editor-store'
import type { RelationEdge, TopicNode } from '../types'

const CAMERA_MS = 420

export function useEditorActions() {
  const rf = useReactFlow<TopicNode, RelationEdge>()
  return useMemo(() => {
    const store = useEditorStore.getState

    const focusNode = (id: string, select = true) => {
      const node = store().nodes.find((n) => n.id === id)
      if (!node) return
      if (select) store().select(id)
      const canvas = document.querySelector('.react-flow')
      const zoom = rf.getZoom()
      if (!canvas?.clientWidth || !Number.isFinite(zoom)) return
      void rf.setCenter(node.position.x, node.position.y, { zoom: Math.max(zoom, 0.9), duration: CAMERA_MS })
    }

    const viewportCenter = () => {
      const el = document.querySelector('.react-flow')
      const rect = el?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }
      return rf.screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    }

    const addAt = (kind: NodeKind, position = viewportCenter()) => {
      const jitter = () => Math.round((Math.random() - 0.5) * 60)
      return store().addNode({ kind, position: { x: position.x + jitter(), y: position.y + jitter() } })
    }

    const addRelated = (fromId: string, kind: NodeKind = 'concept') => {
      const from = store().nodes.find((n) => n.id === fromId)
      if (!from) return null
      const siblings = store().edges.filter((e) => e.source === fromId || e.target === fromId).length
      const angle = siblings * 0.9 + 0.4
      const id = store().addNode({
        kind,
        connectFrom: fromId,
        position: { x: from.position.x + Math.cos(angle) * 180, y: from.position.y + Math.sin(angle) * 150 },
      })
      if (id) focusNode(id, false)
      return id
    }

    const deleteSelection = () => {
      const { nodes, edges, selectedId } = store()
      const nodeIds = nodes.filter((n) => n.selected).map((n) => n.id)
      if (selectedId && !nodeIds.includes(selectedId)) nodeIds.push(selectedId)
      const edgeIds = edges.filter((e) => e.selected).map((e) => e.id)
      if (nodeIds.length) {
        const label = nodeIds.length === 1 ? `“${nodes.find((n) => n.id === nodeIds[0])?.data.label ?? ''}”` : `${nodeIds.length} düğüm`
        const removedEdges = store().deleteNodes(nodeIds)
        toast.success(`${label} silindi${removedEdges ? ` · ${removedEdges} bağlantı kaldırıldı` : ''}.`, { action: { label: 'Geri al', onClick: () => store().undo() } })
      } else if (edgeIds.length) {
        store().deleteEdges(edgeIds)
        toast.success(edgeIds.length === 1 ? 'Bağlantı silindi.' : `${edgeIds.length} bağlantı silindi.`, { action: { label: 'Geri al', onClick: () => store().undo() } })
      }
    }

    const connectFromSelection = (id = store().selectedId) => {
      if (!id) {
        store().setTool('connect')
        toast.info('Bağlantı modu: önce kaynak düğüme, sonra hedef düğüme dokun.')
        return
      }
      store().startConnectFrom(id)
    }

    const handleConnectTap = (nodeId: string) => {
      const { connectFrom } = store()
      if (!connectFrom) {
        store().startConnectFrom(nodeId)
        return
      }
      const result = store().requestConnection(connectFrom, nodeId)
      if (!result.ok) toast.error(result.reason)
    }

    return {
      focusNode,
      addAt,
      addRelated,
      deleteSelection,
      connectFromSelection,
      handleConnectTap,
      fit: () => void rf.fitView({ padding: 0.28, duration: CAMERA_MS }),
      zoomIn: () => void rf.zoomIn({ duration: 200 }),
      zoomOut: () => void rf.zoomOut({ duration: 200 }),
      screenToFlow: rf.screenToFlowPosition,
    }
  }, [rf])
}

export type EditorActions = ReturnType<typeof useEditorActions>
