import { Background, BackgroundVariant, ConnectionMode, MiniMap, NodeToolbar, Position, ReactFlow, type IsValidConnection, type OnConnect } from '@xyflow/react'
import { Crosshair, Link2, MoreHorizontal, Pencil, Plus } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { toast } from 'sonner'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import type { EditorActions } from '../hooks/useEditorActions'
import { checkConnection } from '../store/graph-ops'
import { useEditorStore } from '../store/editor-store'
import type { RelationEdge, TopicNode } from '../types'
import { EditorContextMenu, type MenuTarget } from './EditorContextMenu'
import { RelationEdgeView } from './RelationEdgeView'
import { TopicNodeView } from './TopicNodeView'

const nodeTypes = { topic: TopicNodeView }
const edgeTypes = { relation: RelationEdgeView }
const NODE_ORIGIN: [number, number] = [0.5, 0.5]
const FIT_OPTIONS = { padding: 0.28, maxZoom: 1.1 }

function ArrowMarkers() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <marker id="rh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5 1 8.5" fill="none" stroke="#5CE1E6" strokeWidth="1.4" strokeLinecap="round" />
        </marker>
        <marker id="rh-arrow-danger" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5 1 8.5" fill="none" stroke="#F0716B" strokeWidth="1.4" strokeLinecap="round" />
        </marker>
        {Object.entries(NODE_KIND_META).map(([kind, meta]) => (
          <radialGradient key={kind} id={`rh-g-${kind}`} cx="38%" cy="35%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
            <stop offset="0.35" stopColor={meta.color} />
            <stop offset="1" stopColor={meta.color} stopOpacity={0.55} />
          </radialGradient>
        ))}
      </defs>
    </svg>
  )
}

function QuickActions({ actions, onMore }: { actions: EditorActions; onMore: (id: string, el: HTMLElement) => void }) {
  const selectedId = useEditorStore((s) => s.selectedId)
  const readOnly = useEditorStore((s) => s.readOnly)
  const editing = useEditorStore((s) => s.editingId !== null)
  const connecting = useEditorStore((s) => s.connectFrom !== null)
  if (!selectedId || readOnly || editing || connecting) return null
  const btn = 'grid size-9 place-items-center rounded-lg text-t2 hover:bg-s3 hover:text-t1 [&_svg]:size-[17px]'
  return (
    <NodeToolbar nodeId={selectedId} position={Position.Top} offset={18} className="hidden md:block">
      <div role="toolbar" aria-label="Hızlı eylemler" className="flex gap-0.5 rounded-xl border border-b2 bg-s2/95 p-1 shadow-sh3 backdrop-blur">
        <button type="button" className={btn} aria-label="İlgili konu ekle" title="İlgili konu ekle (N)" onClick={() => actions.addRelated(selectedId)}>
          <Plus />
        </button>
        <button type="button" className={btn} aria-label="Bağlantı oluştur" title="Bağlantı oluştur (C)" onClick={() => actions.connectFromSelection(selectedId)}>
          <Link2 />
        </button>
        <button type="button" className={btn} aria-label="Odakla" title="Odakla" onClick={() => actions.focusNode(selectedId)}>
          <Crosshair />
        </button>
        <button type="button" className={btn} aria-label="Yeniden adlandır" title="Yeniden adlandır (E)" onClick={() => useEditorStore.getState().setEditing(selectedId)}>
          <Pencil />
        </button>
        <button type="button" className={btn} aria-label="Diğer eylemler" title="Diğer eylemler" onClick={(e) => onMore(selectedId, e.currentTarget)}>
          <MoreHorizontal />
        </button>
      </div>
    </NodeToolbar>
  )
}

interface EditorCanvasProps {
  actions: EditorActions
  showMinimap: boolean
  onOpenNotes: (id: string) => void
}

export function EditorCanvas({ actions, showMinimap, onOpenNotes }: EditorCanvasProps) {
  const nodes = useEditorStore((s) => s.nodes)
  const edges = useEditorStore((s) => s.edges)
  const readOnly = useEditorStore((s) => s.readOnly)
  const tool = useEditorStore((s) => s.tool)
  const applyNodeChanges = useEditorStore((s) => s.applyNodeChanges)
  const applyEdgeChanges = useEditorStore((s) => s.applyEdgeChanges)
  const coarse = useMediaQuery('(pointer: coarse)')
  const [menuTarget, setMenuTarget] = useState<MenuTarget>(null)

  const onConnect: OnConnect = useCallback((conn) => {
    const result = useEditorStore.getState().requestConnection(conn.source, conn.target)
    if (!result.ok) toast.error(result.reason)
  }, [])

  const isValidConnection: IsValidConnection<RelationEdge> = useCallback((conn) => {
    const s = useEditorStore.getState()
    return checkConnection(s.edges, new Set(s.nodes.map((n) => n.id)), conn.source, conn.target).ok
  }, [])

  const onNodeClick = useCallback(
    (_: ReactMouseEvent, node: TopicNode) => {
      const s = useEditorStore.getState()
      if (s.tool === 'connect' || s.connectFrom) actions.handleConnectTap(node.id)
      else s.select(node.id)
    },
    [actions],
  )

  const onPaneClick = useCallback(() => {
    const s = useEditorStore.getState()
    if (s.connectFrom) s.cancelConnection()
    s.select(null)
  }, [])

  const onDoubleClick = useCallback(
    (e: ReactMouseEvent) => {
      if (readOnly || !(e.target instanceof Element) || !e.target.classList.contains('react-flow__pane')) return
      actions.addAt('concept', actions.screenToFlow({ x: e.clientX, y: e.clientY }))
    },
    [actions, readOnly],
  )

  const longPress = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null)
  const longPressFired = useRef(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const onTouchEnd = (e: TouchEvent) => {
      if (!longPressFired.current) return
      longPressFired.current = false
      e.preventDefault()
    }
    el.addEventListener('touchend', onTouchEnd, { passive: false })
    return () => el.removeEventListener('touchend', onTouchEnd)
  }, [])
  const cancelLongPress = () => {
    if (longPress.current) clearTimeout(longPress.current.timer)
    longPress.current = null
  }
  const onPointerDownCapture = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'touch') return
    cancelLongPress()
    const target = e.target instanceof Element ? e.target : null
    const nodeEl = target?.closest<HTMLElement>('.react-flow__node')
    const { clientX: x, clientY: y } = e
    longPress.current = {
      x,
      y,
      timer: setTimeout(() => {
        longPress.current = null
        longPressFired.current = true
        const id = nodeEl?.dataset.id
        if (id) {
          useEditorStore.getState().select(id)
          setMenuTarget({ type: 'node', id })
        } else if (!readOnly) setMenuTarget({ type: 'pane', x, y })
        else return
        ;(nodeEl ?? target)?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: x, clientY: y }))
      }, 550),
    }
  }
  const onPointerMoveCapture = (e: ReactPointerEvent) => {
    if (longPress.current && Math.hypot(e.clientX - longPress.current.x, e.clientY - longPress.current.y) > 10) cancelLongPress()
  }

  const openMoreMenu = (id: string, el: HTMLElement) => {
    setMenuTarget({ type: 'node', id })
    const rect = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: rect.left, clientY: rect.bottom + 6 }))
  }

  return (
    <EditorContextMenu target={menuTarget} actions={actions} onOpenNotes={onOpenNotes}>
      <div
        ref={wrapperRef}
        className="absolute inset-0"
        onDoubleClick={onDoubleClick}
        onPointerDownCapture={onPointerDownCapture}
        onPointerMoveCapture={onPointerMoveCapture}
        onPointerUpCapture={cancelLongPress}
        onPointerCancelCapture={cancelLongPress}
      >
        <ArrowMarkers />
        <ReactFlow<TopicNode, RelationEdge>
          className={cn(
            'bg-void [--xy-background-color:transparent]',
            String.raw`[&_.react-flow\_\_pane]:!cursor-default [&_.react-flow\_\_node]:rounded-full [&_.react-flow\_\_node:focus-visible]:!shadow-none [&_.react-flow\_\_node:focus-visible]:!outline-none`,
            String.raw`[&_.react-flow\_\_edge.selectable:hover_.react-flow\_\_edge-path]:!stroke-[2.4px]`,
            String.raw`[&_.react-flow\_\_selection]:!border [&_.react-flow\_\_selection]:!border-dashed [&_.react-flow\_\_selection]:!border-cyan/60 [&_.react-flow\_\_selection]:!bg-cyan/6`,
            String.raw`[&_.react-flow\_\_nodesselection-rect]:!border [&_.react-flow\_\_nodesselection-rect]:!border-dashed [&_.react-flow\_\_nodesselection-rect]:!border-cyan/60 [&_.react-flow\_\_nodesselection-rect]:!bg-cyan/6`,
            String.raw`[&_.react-flow\_\_attribution]:!bg-transparent [&_.react-flow\_\_attribution]:!text-[9px] [&_.react-flow\_\_attribution_a]:!text-t3`,
            tool === 'pan' && String.raw`[&_.react-flow\_\_pane]:!cursor-grab`,
            tool === 'connect' && String.raw`[&_.react-flow\_\_node]:!cursor-crosshair [&_.react-flow\_\_pane]:!cursor-crosshair`,
          )}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodeOrigin={NODE_ORIGIN}
          onNodesChange={applyNodeChanges}
          onEdgesChange={applyEdgeChanges}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          onNodeClick={onNodeClick}
          onNodeDoubleClick={(_, node) => !readOnly && useEditorStore.getState().setEditing(node.id)}
          onPaneClick={onPaneClick}
          onNodeDragStart={() => useEditorStore.getState().beginDrag()}
          onNodeDragStop={() => useEditorStore.getState().endDrag()}
          onSelectionDragStart={() => useEditorStore.getState().beginDrag()}
          onSelectionDragStop={() => useEditorStore.getState().endDrag()}
          onNodeContextMenu={(_, node) => {
            setMenuTarget({ type: 'node', id: node.id })
            useEditorStore.getState().select(node.id)
          }}
          onEdgeContextMenu={(_, edge) => setMenuTarget({ type: 'edge', id: edge.id })}
          onPaneContextMenu={(e) => setMenuTarget({ type: 'pane', x: e.clientX, y: e.clientY })}
          connectionMode={ConnectionMode.Loose}
          connectionRadius={36}
          connectionLineStyle={{ stroke: '#F2B866', strokeWidth: 1.6, strokeDasharray: '5 4' }}
          nodesDraggable={!readOnly && tool !== 'pan'}
          nodesConnectable={!readOnly}
          elementsSelectable
          deleteKeyCode={null}
          multiSelectionKeyCode="Shift"
          selectionOnDrag={!coarse && tool === 'select'}
          panOnDrag={coarse || tool === 'pan' ? true : [1]}
          zoomOnDoubleClick={false}
          onlyRenderVisibleElements={nodes.length > 150}
          minZoom={0.1}
          maxZoom={2.5}
          fitView
          fitViewOptions={FIT_OPTIONS}
          proOptions={{ hideAttribution: false }}
          aria-label="Bilgi grafı tuvali"
        >
          <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="rgba(255,255,255,.09)" />
          {showMinimap ? (
            <MiniMap<TopicNode>
              position="bottom-left"
              pannable
              zoomable
              ariaLabel="Mini harita"
              nodeColor={(n) => NODE_KIND_META[n.data.kind].color}
              nodeStrokeWidth={0}
              nodeBorderRadius={999}
              maskColor="rgba(6,7,13,.65)"
              maskStrokeColor="#5CE1E6"
              maskStrokeWidth={1.5}
              style={{ width: 206, height: 136 }}
              className="!bottom-4 !left-4 hidden overflow-hidden rounded-r3 border border-b1 !bg-s1 md:block"
            />
          ) : null}
          <QuickActions actions={actions} onMore={openMoreMenu} />
        </ReactFlow>
      </div>
    </EditorContextMenu>
  )
}
