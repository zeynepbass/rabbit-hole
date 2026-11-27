import type { EdgeKind, NodeKind } from '@/types/graph'

export interface NodeKindMeta {
  label: string
  color: string
  radius: number
  shortcut?: string
}

export const NODE_KIND_META: Record<NodeKind, NodeKindMeta> = {
  main: { label: 'Ana konu', color: '#F2B866', radius: 24 },
  sub: { label: 'Alt konu', color: '#5CE1E6', radius: 13 },
  concept: { label: 'Kavram', color: '#9B8CFF', radius: 7.5 },
  question: { label: 'Soru', color: '#EF7F9A', radius: 10, shortcut: 'Q' },
  discovery: { label: 'Keşif', color: '#7FD6A4', radius: 10 },
  reference: { label: 'Kaynak', color: '#8E95B8', radius: 8 },
}

export interface EdgeKindMeta {
  label: string
  verb: string
  color: string
  dash?: string
  width: number
  opacity: number
  directed: boolean
}

export const EDGE_KIND_META: Record<EdgeKind, EdgeKindMeta> = {
  contains: { label: 'İçerir', verb: 'içerir', color: '#8E95B8', width: 1.25, opacity: 0.5, directed: false },
  leads: { label: 'Yol açar', verb: 'yol açar', color: '#5CE1E6', width: 1.4, opacity: 0.65, directed: true },
  related: { label: 'İlişkili', verb: 'ilişkili', color: '#9B8CFF', dash: '4 4', width: 1.1, opacity: 0.42, directed: false },
  questions: { label: 'Sorgular', verb: 'sorgular', color: '#EF7F9A', dash: '1 4', width: 1.3, opacity: 0.6, directed: false },
  cites: { label: 'Kaynaklanır', verb: 'kaynaklanır', color: '#8E95B8', width: 1, opacity: 0.35, directed: false },
}

export const SIZE_SCALE = { S: 0.75, M: 1, L: 1.4 } as const

export function inferEdgeKind(source: NodeKind, target: NodeKind): EdgeKind {
  if (source === 'question' || target === 'question') return 'questions'
  if (source === 'reference' || target === 'reference') return 'cites'
  if (source === 'sub' && target === 'sub') return 'leads'
  if (source === 'concept' && target === 'concept') return 'related'
  return 'contains'
}
