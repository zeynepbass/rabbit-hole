import { SIZE_SCALE, NODE_KIND_META } from '@/lib/graph-kinds'
import type { GraphEdgeRecord, GraphNodeRecord, TopicNodeData } from '@/types/graph'
import type { RelationEdge, TopicNode } from '../types'

export function toFlowNode(record: GraphNodeRecord): TopicNode {
  return { id: record.id, type: 'topic', position: record.position, data: record.data }
}

export function toFlowEdge(record: GraphEdgeRecord): RelationEdge {
  return { id: record.id, type: 'relation', source: record.source, target: record.target, data: record.data }
}

export function toNodeRecord(node: TopicNode): GraphNodeRecord {
  return { id: node.id, position: { x: Math.round(node.position.x), y: Math.round(node.position.y) }, data: node.data }
}

export function toEdgeRecord(edge: RelationEdge): GraphEdgeRecord {
  return { id: edge.id, source: edge.source, target: edge.target, data: edge.data ?? { kind: 'contains' } }
}

export function nodeRadius(data: Pick<TopicNodeData, 'kind' | 'size'>) {
  return NODE_KIND_META[data.kind].radius * SIZE_SCALE[data.size ?? 'M']
}

export type ConnectionCheck = { ok: true } | { ok: false; reason: string }

export function checkConnection(edges: Pick<RelationEdge, 'source' | 'target'>[], nodeIds: Set<string>, source: string, target: string): ConnectionCheck {
  if (!source || !target || !nodeIds.has(source) || !nodeIds.has(target)) return { ok: false, reason: 'Bağlantı için iki geçerli düğüm seç.' }
  if (source === target) return { ok: false, reason: 'Bir düğüm kendisine bağlanamaz.' }
  const exists = edges.some((e) => (e.source === source && e.target === target) || (e.source === target && e.target === source))
  if (exists) return { ok: false, reason: 'Bu iki düğüm zaten bağlı.' }
  return { ok: true }
}

export function neighborsOf(edges: Pick<RelationEdge, 'source' | 'target'>[], id: string) {
  const set = new Set<string>([id])
  for (const e of edges) {
    if (e.source === id) set.add(e.target)
    else if (e.target === id) set.add(e.source)
  }
  return set
}

export function searchNodes(nodes: TopicNode[], query: string) {
  const q = query.trim().toLocaleLowerCase('tr')
  if (!q) return []
  return nodes
    .filter((n) => `${n.data.label} ${n.data.description ?? ''} ${n.data.notes ?? ''} ${(n.data.sources ?? []).join(' ')}`.toLocaleLowerCase('tr').includes(q))
    .map((n) => n.id)
}

export function edgeGeometry(a: { x: number; y: number }, b: { x: number; y: number }, ra: number, rb: number, arrowGap: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const bend = 0.12 * (Math.round(a.x * 7 + b.y * 3) % 2 ? 1 : -1)
  const mx = (a.x + b.x) / 2 - uy * len * bend
  const my = (a.y + b.y) / 2 + ux * len * bend
  const sx = a.x + ux * (ra + 3)
  const sy = a.y + uy * (ra + 3)
  const ex = b.x - ux * (rb + arrowGap)
  const ey = b.y - uy * (rb + arrowGap)
  const at = (t: number) => ({ x: (1 - t) ** 2 * sx + 2 * (1 - t) * t * mx + t * t * ex, y: (1 - t) ** 2 * sy + 2 * (1 - t) * t * my + t * t * ey })
  return { path: `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`, at }
}
