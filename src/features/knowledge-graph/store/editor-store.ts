import type { EdgeChangeset, NodeChangeset, XYPosition } from '@xyflow/react'
import { create } from 'zustand'
import { inferEdgeKind } from '@/lib/graph-kinds'
import { createId } from '@/lib/id'
import type { EdgeKind, GraphDocument, NodeKind, TopicNodeData } from '@/types/graph'
import type { EditorTool, RelationEdge, TopicNode } from '../types'
import { checkConnection, neighborsOf, searchNodes, toFlowEdge, toFlowNode, type ConnectionCheck } from './graph-ops'

const HISTORY_LIMIT = 100

interface Snapshot {
  nodes: TopicNode[]
  edges: RelationEdge[]
}

export interface PendingConnection {
  source: string
  target: string
  kind: EdgeKind
}

interface EditorState {
  mapId: string | null
  readOnly: boolean
  nodes: TopicNode[]
  edges: RelationEdge[]
  past: Snapshot[]
  future: Snapshot[]
  revision: number
  selectedId: string | null
  editingId: string | null
  focusMode: boolean
  focusSet: Set<string> | null
  activeEdgeIds: Set<string>
  searchQuery: string
  matches: string[]
  tool: EditorTool
  connectFrom: string | null
  pendingConnection: PendingConnection | null

  load: (doc: Pick<GraphDocument, 'mapId' | 'nodes' | 'edges'>, readOnly: boolean) => void
  replaceGraph: (doc: Pick<GraphDocument, 'nodes' | 'edges'>) => void
  applyNodeChanges: (changes: NodeChangeset<TopicNode>) => void
  applyEdgeChanges: (changes: EdgeChangeset<RelationEdge>) => void
  beginDrag: () => void
  endDrag: () => void
  addNode: (input: { kind: NodeKind; position: XYPosition; label?: string; connectFrom?: string; rename?: boolean }) => string | null
  updateNode: (id: string, patch: Partial<Omit<TopicNodeData, 'createdAt' | 'updatedAt'>>) => void
  deleteNodes: (ids: string[]) => number
  requestConnection: (source: string, target: string) => ConnectionCheck
  confirmConnection: (kind: EdgeKind) => string | null
  cancelConnection: () => void
  connect: (source: string, target: string, kind?: EdgeKind) => ConnectionCheck
  deleteEdges: (ids: string[]) => void
  setEdgeKind: (id: string, kind: EdgeKind) => void
  select: (id: string | null) => void
  setEditing: (id: string | null) => void
  setTool: (tool: EditorTool) => void
  startConnectFrom: (id: string | null) => void
  toggleFocusMode: () => void
  setSearch: (query: string) => void
  undo: () => void
  redo: () => void
}

function highlightState(edges: RelationEdge[], selectedId: string | null, focusMode: boolean) {
  const activeEdgeIds = new Set<string>()
  if (selectedId) for (const e of edges) if (e.source === selectedId || e.target === selectedId) activeEdgeIds.add(e.id)
  return { activeEdgeIds, focusSet: focusMode && selectedId ? neighborsOf(edges, selectedId) : null }
}

const now = () => new Date().toISOString()

export const useEditorStore = create<EditorState>()((set, get) => {
  const snapshot = (): Snapshot => ({ nodes: get().nodes, edges: get().edges })

  const commit = (next: Partial<Pick<EditorState, 'nodes' | 'edges'>> & Partial<EditorState>) => {
    const { past, revision, selectedId, focusMode } = get()
    const edges = next.edges ?? get().edges
    const nodes = next.nodes ?? get().nodes
    const stillSelected = selectedId && nodes.some((n) => n.id === selectedId) ? selectedId : null
    set({
      ...next,
      past: [...past, snapshot()].slice(-HISTORY_LIMIT),
      future: [],
      revision: revision + 1,
      selectedId: next.selectedId !== undefined ? next.selectedId : stillSelected,
      ...highlightState(edges, next.selectedId !== undefined ? next.selectedId : stillSelected, focusMode),
      matches: get().searchQuery ? searchNodes(nodes, get().searchQuery) : [],
    })
  }

  let dragSnapshot: Snapshot | null = null

  return {
    mapId: null,
    readOnly: false,
    nodes: [],
    edges: [],
    past: [],
    future: [],
    revision: 0,
    selectedId: null,
    editingId: null,
    focusMode: false,
    focusSet: null,
    activeEdgeIds: new Set(),
    searchQuery: '',
    matches: [],
    tool: 'select',
    connectFrom: null,
    pendingConnection: null,

    load: (doc, readOnly) =>
      set({
        mapId: doc.mapId,
        readOnly,
        nodes: doc.nodes.map(toFlowNode),
        edges: doc.edges.map(toFlowEdge),
        past: [],
        future: [],
        revision: 0,
        selectedId: null,
        editingId: null,
        focusMode: false,
        focusSet: null,
        activeEdgeIds: new Set(),
        searchQuery: '',
        matches: [],
        tool: 'select',
        connectFrom: null,
        pendingConnection: null,
      }),

    replaceGraph: (doc) => {
      if (get().readOnly) return
      commit({ nodes: doc.nodes.map(toFlowNode), edges: doc.edges.map(toFlowEdge), selectedId: null })
    },

    applyNodeChanges: (changes) => {
      const removals = changes.getByType('remove')
      if (removals.length) {
        get().deleteNodes(removals.map((c) => c.id))
        return
      }
      const nodes = changes.applyTo(get().nodes)
      const selectChange = changes.getByType('select').find((c) => c.selected)
      const patch: Partial<EditorState> = { nodes }
      if (selectChange && selectChange.id !== get().selectedId) {
        patch.selectedId = selectChange.id
        Object.assign(patch, highlightState(get().edges, selectChange.id, get().focusMode))
      }
      set(patch)
    },

    applyEdgeChanges: (changes) => {
      const removals = changes.getByType('remove')
      if (removals.length) {
        get().deleteEdges(removals.map((c) => c.id))
        return
      }
      set({ edges: changes.applyTo(get().edges) })
    },

    beginDrag: () => {
      if (!get().readOnly) dragSnapshot = snapshot()
    },

    endDrag: () => {
      if (!dragSnapshot) return
      const before = dragSnapshot
      dragSnapshot = null
      const moved = before.nodes.some((n, i) => {
        const after = get().nodes[i]
        return !after || after.id !== n.id || after.position.x !== n.position.x || after.position.y !== n.position.y
      })
      if (!moved) return
      set({ past: [...get().past, before].slice(-HISTORY_LIMIT), future: [], revision: get().revision + 1 })
    },

    addNode: ({ kind, position, label, connectFrom, rename = true }) => {
      if (get().readOnly) return null
      const id = createId('n')
      const ts = now()
      const node: TopicNode = {
        id,
        type: 'topic',
        position,
        selected: true,
        data: { label: label ?? (kind === 'question' ? 'Yeni soru?' : 'Yeni konu'), kind, createdAt: ts, updatedAt: ts, size: 'M', status: 'exploring' },
      }
      const nodes = [...get().nodes.map((n) => (n.selected ? { ...n, selected: false } : n)), node]
      let edges = get().edges
      const from = connectFrom ? get().nodes.find((n) => n.id === connectFrom) : undefined
      if (from) edges = [...edges, toFlowEdge({ id: createId('e'), source: from.id, target: id, data: { kind: inferEdgeKind(from.data.kind, kind) } })]
      commit({ nodes, edges, selectedId: id, editingId: rename ? id : null })
      return id
    },

    updateNode: (id, patch) => {
      if (get().readOnly) return
      const target = get().nodes.find((n) => n.id === id)
      if (!target) return
      const changed = (Object.keys(patch) as (keyof typeof patch)[]).some((k) => JSON.stringify(target.data[k]) !== JSON.stringify(patch[k]))
      if (!changed) return
      commit({ nodes: get().nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch, updatedAt: now() } } : n)) })
    },

    deleteNodes: (ids) => {
      if (get().readOnly || ids.length === 0) return 0
      const remove = new Set(ids)
      const edges = get().edges.filter((e) => !remove.has(e.source) && !remove.has(e.target))
      const removedEdges = get().edges.length - edges.length
      commit({ nodes: get().nodes.filter((n) => !remove.has(n.id)), edges, editingId: null, connectFrom: null })
      return removedEdges
    },

    requestConnection: (source, target) => {
      const { nodes, edges, readOnly } = get()
      if (readOnly) return { ok: false, reason: 'Bu harita salt okunur.' }
      const check = checkConnection(edges, new Set(nodes.map((n) => n.id)), source, target)
      if (!check.ok) return check
      const s = nodes.find((n) => n.id === source)
      const t = nodes.find((n) => n.id === target)
      set({ pendingConnection: { source, target, kind: s && t ? inferEdgeKind(s.data.kind, t.data.kind) : 'related' }, connectFrom: null })
      return check
    },

    confirmConnection: (kind) => {
      const pending = get().pendingConnection
      if (!pending) return null
      set({ pendingConnection: null })
      const result = get().connect(pending.source, pending.target, kind)
      return result.ok ? null : result.reason
    },

    cancelConnection: () => set({ pendingConnection: null, connectFrom: null }),

    connect: (source, target, kind) => {
      const { nodes, edges, readOnly } = get()
      if (readOnly) return { ok: false, reason: 'Bu harita salt okunur.' }
      const check = checkConnection(edges, new Set(nodes.map((n) => n.id)), source, target)
      if (!check.ok) return check
      const s = nodes.find((n) => n.id === source)
      const t = nodes.find((n) => n.id === target)
      const edgeKind = kind ?? (s && t ? inferEdgeKind(s.data.kind, t.data.kind) : 'related')
      commit({ edges: [...edges, toFlowEdge({ id: createId('e'), source, target, data: { kind: edgeKind } })] })
      return check
    },

    deleteEdges: (ids) => {
      if (get().readOnly || ids.length === 0) return
      const remove = new Set(ids)
      commit({ edges: get().edges.filter((e) => !remove.has(e.id)) })
    },

    setEdgeKind: (id, kind) => {
      if (get().readOnly) return
      commit({ edges: get().edges.map((e) => (e.id === id ? { ...e, data: { kind } } : e)) })
    },

    select: (id) => {
      const nodes = get().nodes.map((n) => {
        const selected = n.id === id
        return n.selected === selected ? n : { ...n, selected }
      })
      set({ nodes, selectedId: id, ...highlightState(get().edges, id, get().focusMode) })
    },

    setEditing: (id) => set({ editingId: get().readOnly ? null : id }),

    setTool: (tool) => set({ tool, connectFrom: tool === 'connect' ? get().selectedId : null }),

    startConnectFrom: (id) => set({ tool: id ? 'connect' : 'select', connectFrom: id }),

    toggleFocusMode: () => {
      const focusMode = !get().focusMode
      set({ focusMode, ...highlightState(get().edges, get().selectedId, focusMode) })
    },

    setSearch: (query) => set({ searchQuery: query, matches: searchNodes(get().nodes, query) }),

    undo: () => {
      const { past, future } = get()
      const prev = past.at(-1)
      if (!prev || get().readOnly) return
      set({ ...prev, past: past.slice(0, -1), future: [snapshot(), ...future], revision: get().revision + 1, editingId: null, pendingConnection: null })
      const selectedId = get().selectedId && prev.nodes.some((n) => n.id === get().selectedId) ? get().selectedId : null
      set({ selectedId, ...highlightState(prev.edges, selectedId, get().focusMode), matches: searchNodes(prev.nodes, get().searchQuery) })
    },

    redo: () => {
      const { past, future } = get()
      const next = future[0]
      if (!next || get().readOnly) return
      set({ ...next, past: [...past, snapshot()], future: future.slice(1), revision: get().revision + 1, editingId: null, pendingConnection: null })
      const selectedId = get().selectedId && next.nodes.some((n) => n.id === get().selectedId) ? get().selectedId : null
      set({ selectedId, ...highlightState(next.edges, selectedId, get().focusMode), matches: searchNodes(next.nodes, get().searchQuery) })
    },
  }
})
