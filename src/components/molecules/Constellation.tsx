import { memo, useId, useMemo } from 'react'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { CONSTELLATION_H as H, CONSTELLATION_W as W, generateConstellation } from '@/lib/constellation'
import type { NodeKind } from '@/types/graph'

const SCALE: Record<NodeKind, number> = { main: 9, sub: 5, concept: 3, question: 3.6, discovery: 3.8, reference: 3 }

interface ConstellationProps {
  seed: number
  className?: string
  label?: string
  density?: number
  tint?: string
}

export const Constellation = memo(function Constellation({ seed, className, label, density, tint = '#16183A' }: ConstellationProps) {
  const uid = useId().replace(/:/g, '')
  const g = useMemo(() => generateConstellation(seed, density), [seed, density])
  const byId = new Map(g.nodes.map((n) => [n.id, n]))
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <radialGradient id={`bg${uid}`} cx="45%" cy="45%" r="80%">
          <stop offset="0" stopColor={tint} />
          <stop offset="1" stopColor="#07080F" />
        </radialGradient>
        <radialGradient id={`halo${uid}`}>
          <stop offset="0" stopColor="#F2B866" stopOpacity=".5" />
          <stop offset=".45" stopColor="#F2B866" stopOpacity=".12" />
          <stop offset="1" stopColor="#F2B866" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#bg${uid})`} />
      {g.stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}
      {g.edges.map((e, i) => {
        const a = byId.get(e.a)
        const b = byId.get(e.b)
        if (!a || !b) return null
        const m = EDGE_KIND_META[e.kind]
        const stroke = e.kind === 'contains' ? NODE_KIND_META[b.kind].color : m.color
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} strokeOpacity={m.opacity} strokeWidth={m.width} strokeDasharray={m.dash} strokeLinecap="round" />
      })}
      {g.nodes.map((n) => {
        const c = NODE_KIND_META[n.kind].color
        const r = SCALE[n.kind]
        if (n.kind === 'main')
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={r * 3.6} fill={`url(#halo${uid})`} />
              <circle cx={n.x} cy={n.y} r={r} fill={c} />
            </g>
          )
        if (n.kind === 'sub')
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={r} fill="#0E1626" stroke={c} strokeWidth={1.2} />
              <circle cx={n.x} cy={n.y} r={r * 0.42} fill={c} />
            </g>
          )
        if (n.kind === 'question')
          return <circle key={n.id} cx={n.x} cy={n.y} r={r} fill="none" stroke={c} strokeWidth={1} strokeDasharray="2 1.6" />
        if (n.kind === 'reference')
          return <rect key={n.id} x={n.x - r} y={n.y - r} width={r * 2} height={r * 2} rx={1} fill="#151A2B" stroke={c} strokeWidth={1} />
        if (n.kind === 'discovery') {
          const a = r * 1.3
          const b = r * 0.4
          return <path key={n.id} d={`M${n.x} ${n.y - a}L${n.x + b} ${n.y - b}L${n.x + a} ${n.y}L${n.x + b} ${n.y + b}L${n.x} ${n.y + a}L${n.x - b} ${n.y + b}L${n.x - a} ${n.y}L${n.x - b} ${n.y - b}Z`} fill={c} />
        }
        return <circle key={n.id} cx={n.x} cy={n.y} r={r} fill={c} />
      })}
    </svg>
  )
})
