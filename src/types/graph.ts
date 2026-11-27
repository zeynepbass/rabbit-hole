export const NODE_KINDS = ['main', 'sub', 'concept', 'question', 'discovery', 'reference'] as const
export type NodeKind = (typeof NODE_KINDS)[number]

export const EDGE_KINDS = ['contains', 'leads', 'related', 'questions', 'cites'] as const
export type EdgeKind = (typeof EDGE_KINDS)[number]

export type NodeSize = 'S' | 'M' | 'L'
export type NodeStatus = 'exploring' | 'done'

export interface TopicNodeData extends Record<string, unknown> {
  label: string
  kind: NodeKind
  description?: string
  notes?: string
  thought?: string
  sources?: string[]
  size?: NodeSize
  status?: NodeStatus
  createdAt: string
  updatedAt: string
}

export interface RelationEdgeData extends Record<string, unknown> {
  kind: EdgeKind
}

export interface GraphNodeRecord {
  id: string
  position: { x: number; y: number }
  data: TopicNodeData
}

export interface GraphEdgeRecord {
  id: string
  source: string
  target: string
  data: RelationEdgeData
}

export interface GraphDocument {
  mapId: string
  version: 1
  nodes: GraphNodeRecord[]
  edges: GraphEdgeRecord[]
  savedAt: string
}
