import { memo, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { CONSTELLATION_H, CONSTELLATION_W, generateConstellation } from '@/lib/constellation'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { hashString } from '@/lib/rng'
import type { KnowledgeMap } from '@/types/domain'

const W = 900
const H = 300

export const UniverseSky = memo(function UniverseSky({ maps }: { maps: KnowledgeMap[] }) {
  const navigate = useNavigate()
  const clusters = useMemo(() => {
    const list = maps.slice(0, 6)
    const cols = Math.max(1, Math.ceil(list.length / 2))
    return list.map((m, i) => {
      const g = generateConstellation(hashString(m.id), 0.8)
      const col = i % cols
      const row = Math.floor(i / cols)
      const scale = 0.62
      const ox = (col + 0.5) * (W / cols) - (CONSTELLATION_W * scale) / 2 + (row ? 40 : -20)
      const oy = row * 130 + 10
      return { map: m, g, ox, oy, scale }
    })
  }, [maps])

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${maps.length} haritanın takımyıldızları`}>
      <defs>
        <radialGradient id="us-halo">
          <stop offset="0" stopColor="#F2B866" stopOpacity=".55" />
          <stop offset=".45" stopColor="#F2B866" stopOpacity=".12" />
          <stop offset="1" stopColor="#F2B866" stopOpacity="0" />
        </radialGradient>
      </defs>
      {clusters.slice(1).map((c, i) => {
        const a = clusters[i]
        const ax = a.ox + a.g.nodes[0].x * a.scale
        const ay = a.oy + a.g.nodes[0].y * a.scale
        const bx = c.ox + c.g.nodes[0].x * c.scale
        const by = c.oy + c.g.nodes[0].y * c.scale
        return <path key={c.map.id} d={`M${ax} ${ay} Q${(ax + bx) / 2} ${(ay + by) / 2 - 40} ${bx} ${by}`} fill="none" stroke="#9B8CFF" strokeOpacity={0.3} strokeDasharray="4 5" />
      })}
      {clusters.map(({ map, g, ox, oy, scale }) => {
        const byId = new Map(g.nodes.map((n) => [n.id, n]))
        const main = g.nodes[0]
        return (
          <g
            key={map.id}
            transform={`translate(${ox} ${oy}) scale(${scale})`}
            className="cursor-pointer"
            onClick={() => void navigate(`/app/maps/${map.id}`)}
            role="link"
            aria-label={`${map.title} haritasını aç`}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && void navigate(`/app/maps/${map.id}`)}
          >
            <rect width={CONSTELLATION_W} height={CONSTELLATION_H} fill="transparent" />
            {g.edges.map((e, i) => {
              const a = byId.get(e.a)
              const b = byId.get(e.b)
              if (!a || !b) return null
              const m = EDGE_KIND_META[e.kind]
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.kind === 'contains' ? NODE_KIND_META[b.kind].color : m.color} strokeOpacity={m.opacity} strokeWidth={1.6} strokeDasharray={m.dash} />
            })}
            {g.nodes.map((n) =>
              n.kind === 'main' ? (
                <g key={n.id}>
                  <circle cx={n.x} cy={n.y} r={40} fill="url(#us-halo)" />
                  <circle cx={n.x} cy={n.y} r={13} fill="#F2B866" />
                </g>
              ) : (
                <circle key={n.id} cx={n.x} cy={n.y} r={n.kind === 'sub' ? 6 : 4} fill={n.kind === 'sub' ? '#0E1626' : NODE_KIND_META[n.kind].color} stroke={NODE_KIND_META[n.kind].color} strokeWidth={n.kind === 'sub' ? 2 : 0} />
              ),
            )}
            <text x={main.x} y={main.y + 44} textAnchor="middle" className="fill-t1 font-serif text-[26px]" style={{ paintOrder: 'stroke' }} stroke="#06070D" strokeWidth={6}>
              {map.title}
            </text>
          </g>
        )
      })}
    </svg>
  )
})
