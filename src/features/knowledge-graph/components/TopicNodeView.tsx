import { Handle, Position, useViewportStore, type NodeProps } from '@xyflow/react'
import { memo, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import type { NodeKind } from '@/types/graph'
import { nodeRadius } from '../store/graph-ops'
import { useEditorStore } from '../store/editor-store'
import type { TopicNode } from '../types'

const LABEL_TIER: Record<NodeKind, number> = { main: 0, sub: 1, concept: 2, question: 2, discovery: 2, reference: 2 }
const HANDLE_POSITIONS = [Position.Top, Position.Right, Position.Bottom, Position.Left]

const LABEL_BASE = 'inline-block rounded-full px-2 py-0.5 font-sans text-[12.5px] font-medium text-t2 [text-shadow:0_0_4px_var(--color-void),0_0_2px_var(--color-void),0_0_1px_var(--color-void)]'
const LABEL_KIND: Record<NodeKind, string> = {
  main: 'font-serif text-[17px] text-[#f4f1ea]',
  sub: 'font-semibold text-[#e3e6f2]',
  concept: '',
  question: 'italic',
  discovery: '',
  reference: '',
}
const LABEL_SELECTED = 'bg-t1 font-semibold text-deep [text-shadow:none]'
const LABEL_MATCH = 'bg-[#2a2114] text-ember shadow-[0_0_0_1px_rgba(242,184,102,.5)] [text-shadow:none]'

function Shape({ kind, r }: { kind: NodeKind; r: number }) {
  const c = NODE_KIND_META[kind].color
  const gid = `rh-g-${kind}`
  switch (kind) {
    case 'main':
      return (
        <>
          <circle r={r + 9} fill="none" stroke={c} strokeOpacity={0.28} />
          <circle r={r + 16} fill="none" stroke={c} strokeOpacity={0.14} strokeDasharray="1 4" />
          <circle r={r} fill={`url(#${gid})`} />
        </>
      )
    case 'sub':
      return (
        <>
          <circle r={r} fill="#0E1626" stroke={c} strokeWidth={1.6} />
          <circle r={r * 0.42} fill={`url(#${gid})`} />
        </>
      )
    case 'concept':
      return <circle r={r} fill={`url(#${gid})`} />
    case 'question':
      return (
        <>
          <circle r={r} fill="#1A1020" stroke={c} strokeWidth={1.5} strokeDasharray="3 2.4" />
          <text y={r * 0.42} textAnchor="middle" fontFamily="Lora, serif" fontWeight={600} fontSize={r * 1.25} fill={c}>
            ?
          </text>
        </>
      )
    case 'discovery': {
      const a = r * 1.25
      const b = r * 0.38
      return <path d={`M0 ${-a}L${b} ${-b}L${a} 0L${b} ${b}L0 ${a}L${-b} ${b}L${-a} 0L${-b} ${-b}Z`} fill={`url(#${gid})`} />
    }
    case 'reference':
      return (
        <>
          <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={r * 0.35} fill="#151A2B" stroke={c} strokeWidth={1.4} />
          <path d={`M${-r * 0.45} ${-r * 0.25}h${r * 0.9}M${-r * 0.45} ${r * 0.2}h${r * 0.6}`} stroke={c} strokeWidth={1.2} strokeLinecap="round" />
        </>
      )
  }
}

function InlineRename({ id, label }: { id: string; label: string }) {
  const [value, setValue] = useState(label)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let frame = 0
    let attempts = 0
    const tryFocus = () => {
      const el = ref.current
      if (!el) return
      el.focus({ preventScroll: true })
      if (document.activeElement === el) el.select()
      else if (attempts++ < 30) frame = requestAnimationFrame(tryFocus)
    }
    tryFocus()
    return () => cancelAnimationFrame(frame)
  }, [])
  const finish = (save: boolean) => {
    const { updateNode, setEditing } = useEditorStore.getState()
    const next = value.trim()
    if (save && next) updateNode(id, { label: next.slice(0, 120) })
    setEditing(null)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation()
    if (e.key === 'Enter') finish(true)
    if (e.key === 'Escape') finish(false)
  }
  return (
    <input
      ref={ref}
      value={value}
      maxLength={120}
      aria-label="Düğüm adı"
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => finish(true)}
      className="nodrag nopan w-48 rounded-full border border-cyan bg-deep px-3 py-1 text-center text-[13px] text-t1 shadow-glow-c focus:outline-none"
    />
  )
}

export const TopicNodeView = memo(function TopicNodeView({ id, data, selected }: NodeProps<TopicNode>) {
  const meta = NODE_KIND_META[data.kind]
  const r = nodeRadius(data)
  const extent = data.kind === 'main' ? r + 18 : Math.max(r * 1.3, 14)
  const box = extent * 2
  const dimmed = useEditorStore((s) => (s.focusSet ? !s.focusSet.has(id) : false) || (s.matches.length > 0 && !s.matches.includes(id)))
  const matched = useEditorStore((s) => s.matches.includes(id))
  const editing = useEditorStore((s) => s.editingId === id)
  const isConnectSource = useEditorStore((s) => s.connectFrom === id)
  const connecting = useEditorStore((s) => s.connectFrom !== null && s.connectFrom !== id)
  const zoomTier = useViewportStore((s) => (s.transform[2] < 0.45 ? 0 : s.transform[2] < 0.7 ? 1 : 2))
  const showLabel = editing || selected || matched || LABEL_TIER[data.kind] <= zoomTier
  const ring = data.kind === 'main' ? r + 22 : r + 8

  return (
    <div
      className={cn(
        'group relative grid place-items-center transition-[opacity,scale] duration-200 ease-rh',
        String.raw`in-[.react-flow\_\_node.dragging]:scale-106`,
        String.raw`in-[.react-flow\_\_node:focus-visible]:[&>svg]:drop-shadow-[0_0_6px_rgba(92,225,230,.9)]`,
        dimmed && 'opacity-[.22]',
      )}
      style={{ width: box, height: box, ['--rh-c' as string]: meta.color }}
      data-kind={data.kind}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full transition-[opacity,scale] duration-150 ease-out',
          'bg-[radial-gradient(circle,color-mix(in_srgb,var(--rh-c)_50%,transparent)_0%,color-mix(in_srgb,var(--rh-c)_12%,transparent)_45%,transparent_70%)]',
          String.raw`group-hover:scale-125 group-hover:opacity-90 in-[.react-flow\_\_node.selected]:scale-125 in-[.react-flow\_\_node.selected]:opacity-90`,
          data.kind === 'main' ? 'opacity-90' : 'opacity-55',
        )}
        style={{ width: r * (data.kind === 'main' ? 7.2 : 5.6), height: r * (data.kind === 'main' ? 7.2 : 5.6) }} />
      <svg width={box} height={box} viewBox={`${-extent} ${-extent} ${box} ${box}`} className="relative overflow-visible" aria-hidden="true">
        <Shape kind={data.kind} r={r} />
        {selected || isConnectSource ? <circle r={ring} fill="none" stroke={isConnectSource ? '#F2B866' : '#EEECF5'} strokeWidth={1.5} strokeDasharray={isConnectSource ? '4 3' : undefined} /> : null}
        {matched && !selected ? (
          <>
            <circle r={r + 9} fill="none" stroke="#F2B866" strokeWidth={1.6} strokeDasharray="4 3" />
            <circle r={r + 15} fill="none" stroke="#F2B866" strokeOpacity={0.3} />
          </>
        ) : null}
        <circle r={r + 6} fill="none" stroke={meta.color} strokeOpacity={0.7} strokeWidth={1.2} className="opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
      </svg>
      {HANDLE_POSITIONS.map((p) => (
        <Handle
          key={p}
          id={p}
          type="source"
          position={p}
          style={{ [p]: extent - ring }}
          className={cn(
            '!size-[9px] !min-h-0 !min-w-0 !border-[1.3px] !border-t1 !bg-deep opacity-0 transition-opacity duration-150 pointer-coarse:!size-4',
            String.raw`group-hover:opacity-100 in-[.react-flow\_\_node.selected]:opacity-100 [&.connectingto]:!bg-ember`,
            connecting && '!border-ember opacity-100',
          )}
        />
      ))}
      <div
        className={cn(
          'pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 whitespace-nowrap',
          data.kind === 'main' && 'mt-0',
          !showLabel && 'sr-only',
        )}
      >
        {editing ? (
          <span className="pointer-events-auto">
            <InlineRename id={id} label={data.label} />
          </span>
        ) : (
          <span
            className={cn(LABEL_BASE, LABEL_KIND[data.kind], selected && LABEL_SELECTED, matched && !selected && LABEL_MATCH)}
          >
            {data.label}
          </span>
        )}
      </div>
      <span className="sr-only">
        , {meta.label}
        {data.status === 'done' ? ', tamamlandı' : ''}
      </span>
    </div>
  )
})
