import { BaseEdge, EdgeLabelRenderer, useInternalNode, type EdgeProps, type InternalNode } from '@xyflow/react'
import { X } from 'lucide-react'
import { memo } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { edgeGeometry, nodeRadius } from '../store/graph-ops'
import { useEditorStore } from '../store/editor-store'
import type { RelationEdge, TopicNode } from '../types'

function center(node: InternalNode<TopicNode>) {
  const { x, y } = node.internals.positionAbsolute
  return { x: x + (node.measured.width ?? 0) / 2, y: y + (node.measured.height ?? 0) / 2 }
}

export const RelationEdgeView = memo(function RelationEdgeView({ id, source, target, data, selected }: EdgeProps<RelationEdge>) {
  const s = useInternalNode<TopicNode>(source)
  const t = useInternalNode<TopicNode>(target)
  const active = useEditorStore((st) => st.activeEdgeIds.has(id))
  const dimmed = useEditorStore((st) => (st.focusSet ? !(st.focusSet.has(source) && st.focusSet.has(target)) : false))
  const readOnly = useEditorStore((st) => st.readOnly)
  const reduced = useReducedMotion()
  if (!s || !t) return null

  const kind = data?.kind ?? 'contains'
  const meta = EDGE_KIND_META[kind]
  const { path, at } = edgeGeometry(center(s), center(t), nodeRadius(s.data), nodeRadius(t.data), meta.directed ? 7 : 3)
  const highlighted = active || selected
  const color = selected ? '#F0716B' : kind === 'contains' ? NODE_KIND_META[t.data.kind].color : meta.color
  const opacity = dimmed ? 0.08 : highlighted ? 0.95 : meta.opacity
  const mid = at(0.5)

  return (
    <>
      {highlighted && !dimmed ? <path d={path} fill="none" stroke={color} strokeWidth={6} opacity={0.25} className="blur-[2.4px]" /> : null}
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={18}
        markerEnd={meta.directed ? `url(#rh-arrow${selected ? '-danger' : ''})` : undefined}
        style={{ stroke: color, strokeWidth: highlighted ? 2 : meta.width, strokeDasharray: meta.dash, strokeLinecap: 'round', opacity }}
      />
      {kind === 'leads' && !dimmed
        ? [0.3, 0.62].map((p) => {
            const pt = at(p)
            return (
              <circle key={p} r={1.9} fill="#CFFBFC" cx={reduced ? pt.x : 0} cy={reduced ? pt.y : 0} opacity={highlighted ? 1 : 0.7}>
                {reduced ? null : <animateMotion dur="2.4s" repeatCount="indefinite" path={path} begin={`${-p * 2.4}s`} />}
              </circle>
            )
          })
        : null}
      {selected && !readOnly ? (
        <EdgeLabelRenderer>
          <button
            type="button"
            className="nodrag nopan pointer-events-auto absolute grid size-7 place-items-center rounded-full border border-danger/50 bg-s2 text-danger-text shadow-sh2 hover:bg-danger hover:text-white"
            style={{ transform: `translate(-50%, -50%) translate(${mid.x}px, ${mid.y}px)` }}
            aria-label={`${meta.label} bağlantısını sil`}
            onClick={() => useEditorStore.getState().deleteEdges([id])}
          >
            <X className="size-3.5" />
          </button>
        </EdgeLabelRenderer>
      ) : null}
    </>
  )
})
