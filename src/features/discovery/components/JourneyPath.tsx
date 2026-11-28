import { memo } from 'react'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import type { CatalogTopic } from '@/types/domain'
import type { Suggestion } from '@/services/discovery.service'

interface Props {
  stops: CatalogTopic[]
  position: number
  branches: Suggestion[]
  onSelect: (index: number) => void
}

const W = 1200
const H = 360

function pointFor(i: number, n: number) {
  const x = n === 1 ? W / 2 : 110 + (i * (W - 220)) / (n - 1)
  const y = H / 2 + Math.sin(i * 1.3) * 40
  return { x, y }
}

function relationBetween(a: CatalogTopic, b: CatalogTopic) {
  return a.links.find((l) => l.to === b.slug)?.relation ?? b.links.find((l) => l.to === a.slug)?.relation ?? 'leads'
}

export const JourneyPath = memo(function JourneyPath({ stops, position, branches, onSelect }: Props) {
  const pts = stops.map((_, i) => pointFor(i, stops.length))
  const cur = pts[position]
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="hidden h-auto w-full md:block" role="img" aria-label={`Keşif yolu: ${stops.map((s) => s.title).join(' → ')}`}>
        <defs>
          <marker id="jp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M1 1.5L8.5 5 1 8.5" fill="none" stroke="#5CE1E6" strokeWidth="1.4" strokeLinecap="round" />
          </marker>
          <radialGradient id="jp-halo">
            <stop offset="0" stopColor="#5CE1E6" stopOpacity=".35" />
            <stop offset="1" stopColor="#5CE1E6" stopOpacity="0" />
          </radialGradient>
        </defs>
        {branches.slice(0, 4).map((b, i) => {
          const above = i % 2 === 0
          const bx = Math.min(W - 60, Math.max(60, cur.x + [-120, 140, 150, -150][i]))
          const by = cur.y + (above ? -125 : 130)
          const label = b.topic.title.length > 24 ? `${b.topic.title.slice(0, 23)}…` : b.topic.title
          return (
            <g key={b.topic.slug} opacity={0.75}>
              <path d={`M${cur.x} ${cur.y + (above ? -30 : 30)} Q${(cur.x + bx) / 2} ${by + (above ? 40 : -40)} ${bx} ${by}`} fill="none" stroke={EDGE_KIND_META[b.relation].color} strokeOpacity={0.5} strokeDasharray={EDGE_KIND_META[b.relation].dash ?? '3 4'} />
              <circle cx={bx} cy={by} r={5} fill={NODE_KIND_META[b.topic.kind].color} />
              <text x={bx} y={above ? by - 12 : by + 22} textAnchor="middle" className="fill-t2 font-sans text-[13px]">
                {label}
              </text>
            </g>
          )
        })}
        {pts.slice(1).map((p, i) => {
          const a = pts[i]
          const passed = i + 1 <= position
          const rel = relationBetween(stops[i], stops[i + 1])
          const mx = (a.x + p.x) / 2
          const my = (a.y + p.y) / 2 - 26
          return (
            <g key={i}>
              <path d={`M${a.x + 20} ${a.y} Q${mx} ${my} ${p.x - 24} ${p.y}`} fill="none" stroke="#5CE1E6" strokeWidth={passed ? 2 : 1.2} strokeOpacity={passed ? 0.95 : 0.25} markerEnd={passed ? 'url(#jp-arrow)' : undefined} strokeDasharray={passed ? undefined : '4 5'} />
              <g transform={`translate(${mx} ${my + 6})`}>
                <rect x={-42} y={-12} width={84} height={24} rx={12} fill="#0A0C16" stroke="#5CE1E6" strokeOpacity={passed ? 0.5 : 0.2} />
                <text textAnchor="middle" y={4} className={cn('font-mono text-[12px]', passed ? 'fill-cyan' : 'fill-t3')}>
                  {i + 1 === position + 1 ? 'sıradaki' : EDGE_KIND_META[rel].verb}
                </text>
              </g>
            </g>
          )
        })}
        {pts.map((p, i) => {
          const stop = stops[i]
          const c = NODE_KIND_META[stop.kind].color
          const isCur = i === position
          const future = i > position
          return (
            <g key={stop.slug} opacity={future ? 0.4 : 1} className="cursor-pointer" onClick={() => onSelect(i)}>
              {isCur ? <circle cx={p.x} cy={p.y} r={60} fill="url(#jp-halo)" /> : null}
              {isCur ? <circle cx={p.x} cy={p.y} r={30} fill="none" stroke="#EEECF5" strokeWidth={1.5} /> : null}
              <circle cx={p.x} cy={p.y} r={stop.kind === 'main' ? 20 : 15} fill={stop.kind === 'sub' ? '#0E1626' : c} stroke={c} strokeWidth={1.6} />
              {stop.kind === 'sub' ? <circle cx={p.x} cy={p.y} r={6} fill={c} /> : null}
              <text x={p.x} y={p.y + 52} textAnchor="middle" className={cn('text-[16px]', stop.kind === 'main' ? 'fill-t1 font-serif' : 'fill-t1 font-sans font-semibold', future && 'fill-t3')}>
                {stop.title}
              </text>
            </g>
          )
        })}
      </svg>
      <ol className="flex flex-col md:hidden" aria-label="Keşif yolu">
        {stops.map((stop, i) => (
          <li key={stop.slug} className="relative flex gap-4 pb-5 last:pb-0">
            {i < stops.length - 1 ? <span aria-hidden="true" className={cn('absolute top-8 bottom-0 left-[15px] w-px', i < position ? 'bg-cyan' : 'border-l border-dashed border-b3')} /> : null}
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={i === position ? 'step' : undefined}
              className={cn('relative grid size-8 shrink-0 place-items-center rounded-full border-2 bg-deep', i === position ? 'border-t1' : i < position ? 'border-cyan' : 'border-b3 opacity-60')}
              aria-label={`${i + 1}. durak: ${stop.title}`}
            >
              <span className="size-3 rounded-full" style={{ background: NODE_KIND_META[stop.kind].color }} />
            </button>
            <span className={cn('pt-1 text-[15px]', i === position ? 'font-semibold text-t1' : i > position ? 'text-t3' : 'text-t2')}>{stop.title}</span>
          </li>
        ))}
      </ol>
    </>
  )
})
