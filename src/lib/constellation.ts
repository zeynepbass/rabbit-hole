import { createRng } from '@/lib/rng'
import type { EdgeKind, NodeKind } from '@/types/graph'

interface CNode {
  id: string
  kind: NodeKind
  x: number
  y: number
}
interface CEdge {
  a: string
  b: string
  kind: EdgeKind
}

export const CONSTELLATION_W = 400
export const CONSTELLATION_H = 240
const W = CONSTELLATION_W
const H = CONSTELLATION_H

export function generateConstellation(seed: number, density = 1) {
  const rng = createRng(seed)
  const nodes: CNode[] = []
  const edges: CEdge[] = []
  const cx = W * (0.4 + rng() * 0.2)
  const cy = H * (0.4 + rng() * 0.2)
  nodes.push({ id: 'm', kind: 'main', x: cx, y: cy })
  const subs = Math.round((3 + Math.floor(rng() * 3)) * density)
  const leafKinds: NodeKind[] = ['concept', 'concept', 'concept', 'question', 'discovery', 'reference']
  for (let i = 0; i < subs; i++) {
    const angle = (i / subs) * Math.PI * 2 + rng() * 0.6
    const dist = H * (0.26 + rng() * 0.12)
    const sx = cx + Math.cos(angle) * dist * 1.35
    const sy = cy + Math.sin(angle) * dist
    nodes.push({ id: `s${i}`, kind: 'sub', x: sx, y: sy })
    edges.push({ a: 'm', b: `s${i}`, kind: 'contains' })
    const leaves = 1 + Math.floor(rng() * 3)
    for (let j = 0; j < leaves; j++) {
      const b = angle + (rng() - 0.5) * 1.6
      const e = H * (0.12 + rng() * 0.1)
      const kind = leafKinds[Math.floor(rng() * leafKinds.length)]
      nodes.push({ id: `l${i}-${j}`, kind, x: sx + Math.cos(b) * e * 1.3, y: sy + Math.sin(b) * e })
      edges.push({ a: `s${i}`, b: `l${i}-${j}`, kind: kind === 'question' ? 'questions' : kind === 'reference' ? 'cites' : 'contains' })
    }
  }
  for (let i = 0; i < subs - 1; i++) if (rng() > 0.5) edges.push({ a: `s${i}`, b: `s${i + 1}`, kind: rng() > 0.5 ? 'related' : 'leads' })
  const stars = Array.from({ length: 70 }, () => ({ x: rng() * W, y: rng() * H, r: rng() * 0.8 + 0.2, o: rng() * 0.45 + 0.1 }))
  return { nodes, edges, stars }
}
