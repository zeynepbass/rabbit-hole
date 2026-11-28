import { z } from 'zod'
import { EDGE_KINDS, NODE_KINDS, type GraphDocument, type GraphEdgeRecord, type GraphNodeRecord } from '@/types/graph'
import { currentUserId } from './auth.service'
import { db, ready } from './db'
import { ForbiddenError, mockLatency, NotFoundError } from './latency'

const nodeSchema = z.object({
  id: z.string().min(1),
  position: z.object({ x: z.number().finite(), y: z.number().finite() }),
  data: z.object({
    label: z.string().min(1).max(120),
    kind: z.enum(NODE_KINDS),
    description: z.string().max(4000).optional(),
    notes: z.string().max(10000).optional(),
    thought: z.string().max(1000).optional(),
    sources: z.array(z.string().max(300)).max(50).optional(),
    size: z.enum(['S', 'M', 'L']).optional(),
    status: z.enum(['exploring', 'done']).optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
})

const edgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  data: z.object({ kind: z.enum(EDGE_KINDS) }),
})

export const graphFileSchema = z
  .object({
    version: z.literal(1),
    nodes: z.array(nodeSchema).max(5000),
    edges: z.array(edgeSchema).max(20000),
  })
  .superRefine((doc, ctx) => {
    const ids = new Set(doc.nodes.map((n) => n.id))
    if (ids.size !== doc.nodes.length) ctx.addIssue({ code: 'custom', message: 'Dosyada aynı kimliğe sahip birden fazla düğüm var.' })
    for (const e of doc.edges) {
      if (!ids.has(e.source) || !ids.has(e.target)) {
        ctx.addIssue({ code: 'custom', message: 'Bazı bağlantılar var olmayan düğümlere işaret ediyor.' })
        return
      }
    }
  })

export function parseGraphFile(text: string) {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error('Dosya geçerli bir JSON değil.')
  }
  const result = graphFileSchema.safeParse(json)
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? 'Dosya biçimi tanınmadı.')
  return result.data as Pick<GraphDocument, 'nodes' | 'edges' | 'version'>
}

export const graphService = {
  async load(mapId: string): Promise<GraphDocument> {
    await ready()
    await mockLatency(200, 420)
    const map = db.all('maps').find((m) => m.id === mapId)
    if (!map) throw new NotFoundError('Harita')
    if (map.visibility !== 'public' && map.ownerId !== currentUserId()) throw new ForbiddenError()
    return db.graph(mapId) ?? { mapId, version: 1, nodes: [], edges: [], savedAt: map.updatedAt }
  },

  async save(mapId: string, nodes: GraphNodeRecord[], edges: GraphEdgeRecord[]): Promise<GraphDocument> {
    await ready()
    await mockLatency(80, 180)
    const maps = db.all('maps')
    const index = maps.findIndex((m) => m.id === mapId)
    if (index < 0) throw new NotFoundError('Harita')
    if (maps[index].ownerId !== currentUserId()) throw new ForbiddenError()
    const savedAt = new Date().toISOString()
    const doc: GraphDocument = { mapId, version: 1, nodes, edges, savedAt }
    db.saveGraph(doc)
    maps[index] = { ...maps[index], nodeCount: nodes.length, edgeCount: edges.length, updatedAt: savedAt }
    db.save('maps', maps)
    return doc
  },
}
