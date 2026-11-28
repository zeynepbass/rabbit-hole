import type { EdgeKind, GraphEdgeRecord, GraphNodeRecord, NodeKind } from '@/types/graph'

export interface BranchSpec {
  label: string
  description?: string
  leaves: [label: string, kind: NodeKind][]
}

const leafRelation = (kind: NodeKind): EdgeKind => (kind === 'question' ? 'questions' : kind === 'reference' ? 'cites' : 'contains')

export function buildRadialGraph(main: string, branches: BranchSpec[], timestamp: string, idPrefix: string) {
  const nodes: GraphNodeRecord[] = []
  const edges: GraphEdgeRecord[] = []
  const node = (id: string, label: string, kind: NodeKind, x: number, y: number, description?: string): GraphNodeRecord => ({
    id,
    position: { x: Math.round(x), y: Math.round(y) },
    data: { label, kind, description, createdAt: timestamp, updatedAt: timestamp, size: 'M', status: 'exploring' },
  })
  const rootId = `${idPrefix}-root`
  nodes.push(node(rootId, main, 'main', 0, 0))
  branches.forEach((branch, i) => {
    const angle = (i / branches.length) * Math.PI * 2 - Math.PI / 2
    const sx = Math.cos(angle) * 300
    const sy = Math.sin(angle) * 230
    const subId = `${idPrefix}-b${i}`
    nodes.push(node(subId, branch.label, 'sub', sx, sy, branch.description))
    edges.push({ id: `${idPrefix}-e-root-${i}`, source: rootId, target: subId, data: { kind: 'contains' } })
    branch.leaves.forEach(([label, kind], j) => {
      const spread = (j - (branch.leaves.length - 1) / 2) * 0.55
      const a = angle + spread
      const leafId = `${subId}-l${j}`
      nodes.push(node(leafId, label, kind, sx + Math.cos(a) * 190, sy + Math.sin(a) * 150))
      edges.push({ id: `${leafId}-e`, source: subId, target: leafId, data: { kind: leafRelation(kind) } })
    })
    if (i > 0) edges.push({ id: `${idPrefix}-lead-${i}`, source: `${idPrefix}-b${i - 1}`, target: subId, data: { kind: i % 2 ? 'leads' : 'related' } })
  })
  return { nodes, edges }
}
