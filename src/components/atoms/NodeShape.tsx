import { memo, useId } from 'react'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import type { NodeKind } from '@/types/graph'

interface NodeShapeProps {
  kind: NodeKind
  size?: number
  className?: string
  title?: string
}

function ShapeBody({ kind, r, c, gid }: { kind: NodeKind; r: number; c: string; gid: string }) {
  switch (kind) {
    case 'main':
      return (
        <>
          <circle r={r * 1.35} fill="none" stroke={c} strokeOpacity={0.3} />
          <circle r={r} fill={`url(#${gid})`} />
        </>
      )
    case 'sub':
      return (
        <>
          <circle r={r} fill="#0E1626" stroke={c} strokeWidth={r * 0.16} />
          <circle r={r * 0.42} fill={c} />
        </>
      )
    case 'concept':
      return <circle r={r * 0.8} fill={`url(#${gid})`} />
    case 'question':
      return (
        <>
          <circle r={r} fill="#1A1020" stroke={c} strokeWidth={r * 0.15} strokeDasharray={`${r * 0.3} ${r * 0.24}`} />
          <text y={r * 0.42} textAnchor="middle" fontFamily="Lora, serif" fontWeight={600} fontSize={r * 1.25} fill={c}>
            ?
          </text>
        </>
      )
    case 'discovery': {
      const a = r * 1.2
      const b = r * 0.36
      return <path d={`M0 ${-a}L${b} ${-b}L${a} 0L${b} ${b}L0 ${a}L${-b} ${b}L${-a} 0L${-b} ${-b}Z`} fill={c} />
    }
    case 'reference':
      return (
        <>
          <rect x={-r * 0.85} y={-r * 0.85} width={r * 1.7} height={r * 1.7} rx={r * 0.3} fill="#151A2B" stroke={c} strokeWidth={r * 0.14} />
          <path d={`M${-r * 0.4} ${-r * 0.2}h${r * 0.8}M${-r * 0.4} ${r * 0.22}h${r * 0.5}`} stroke={c} strokeWidth={r * 0.12} strokeLinecap="round" />
        </>
      )
  }
}

export const NodeShape = memo(function NodeShape({ kind, size = 14, className, title }: NodeShapeProps) {
  const c = NODE_KIND_META[kind].color
  const r = 10
  const gid = `rh-sphere${useId().replace(/:/g, '')}`
  return (
    <svg
      viewBox="-14 -14 28 28"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={gid} cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="0.35" stopColor={c} />
          <stop offset="1" stopColor={c} stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <ShapeBody kind={kind} r={r} c={c} gid={gid} />
    </svg>
  )
})
