import { createId } from '@/lib/id'
import type { KnowledgeMap, MapCategory, MapCover, Visibility } from '@/types/domain'
import type { GraphDocument, NodeKind } from '@/types/graph'
import { currentUserId } from './auth.service'
import { db, ready } from './db'
import { ForbiddenError, mockLatency, NotFoundError } from './latency'

export interface MapInput {
  title: string
  description: string
  category: MapCategory
  visibility: Visibility
  cover: MapCover
}

export type MapSort = 'updated' | 'created' | 'title' | 'nodes' | 'popular'

export interface PublicMapQuery {
  search?: string
  category?: MapCategory | 'all'
  sort?: MapSort
}

export function sortMaps(maps: KnowledgeMap[], sort: MapSort) {
  const copy = [...maps]
  switch (sort) {
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'tr'))
    case 'nodes':
      return copy.sort((a, b) => b.nodeCount - a.nodeCount)
    case 'popular':
      return copy.sort((a, b) => b.likes - a.likes)
    case 'created':
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case 'updated':
      return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }
}

export interface StarterOptions {
  rootKind?: Extract<NodeKind, 'main' | 'question'>
  reference?: string
}

function starterGraph(map: KnowledgeMap, options: StarterOptions = {}): GraphDocument {
  const now = new Date().toISOString()
  const base = { createdAt: now, updatedAt: now, size: 'M' as const, status: 'exploring' as const }
  const rootId = createId('n')
  const nodes: GraphDocument['nodes'] = [
    { id: rootId, position: { x: 0, y: 0 }, data: { ...base, label: map.title, kind: options.rootKind ?? 'main', description: map.description } },
  ]
  const edges: GraphDocument['edges'] = []
  if (options.reference) {
    const refId = createId('n')
    nodes.push({ id: refId, position: { x: 220, y: 120 }, data: { ...base, label: options.reference, kind: 'reference', sources: [options.reference] } })
    edges.push({ id: createId('e'), source: rootId, target: refId, data: { kind: 'cites' } })
  }
  return { mapId: map.id, version: 1, savedAt: now, nodes, edges }
}

function ownedMap(id: string) {
  const userId = currentUserId()
  const maps = db.all('maps')
  const index = maps.findIndex((m) => m.id === id)
  if (index < 0) throw new NotFoundError('Harita')
  if (maps[index].ownerId !== userId) throw new ForbiddenError()
  return { maps, index }
}

export const mapsService = {
  async listMine(): Promise<KnowledgeMap[]> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    return sortMaps(db.all('maps').filter((m) => m.ownerId === userId), 'updated')
  },

  async listPublic(query: PublicMapQuery = {}): Promise<KnowledgeMap[]> {
    await ready()
    await mockLatency()
    const search = query.search?.trim().toLocaleLowerCase('tr') ?? ''
    const rows = db
      .all('maps')
      .filter((m) => m.visibility === 'public')
      .filter((m) => !query.category || query.category === 'all' || m.category === query.category)
      .filter((m) => !search || `${m.title} ${m.description}`.toLocaleLowerCase('tr').includes(search))
    return sortMaps(rows, query.sort ?? 'popular')
  },

  async get(id: string): Promise<KnowledgeMap> {
    await ready()
    await mockLatency(60, 140)
    const map = db.all('maps').find((m) => m.id === id)
    if (!map) throw new NotFoundError('Harita')
    if (map.visibility !== 'public' && map.ownerId !== currentUserId()) throw new ForbiddenError()
    return map
  },

  async create(input: MapInput, options: StarterOptions = {}): Promise<KnowledgeMap> {
    await ready()
    await mockLatency()
    const now = new Date().toISOString()
    const draft: KnowledgeMap = { ...input, id: createId('map'), ownerId: currentUserId(), nodeCount: 0, edgeCount: 0, likes: 0, createdAt: now, updatedAt: now }
    const graph = starterGraph(draft, options)
    const map = { ...draft, nodeCount: graph.nodes.length, edgeCount: graph.edges.length }
    db.saveGraph(graph)
    db.save('maps', [map, ...db.all('maps')])
    return map
  },

  async update(id: string, patch: Partial<MapInput>): Promise<KnowledgeMap> {
    await ready()
    await mockLatency()
    const { maps, index } = ownedMap(id)
    const next = { ...maps[index], ...patch, updatedAt: new Date().toISOString() }
    maps[index] = next
    db.save('maps', maps)
    return next
  },

  async remove(id: string): Promise<void> {
    await ready()
    await mockLatency()
    const { maps, index } = ownedMap(id)
    maps.splice(index, 1)
    db.save('maps', maps)
    db.deleteGraph(id)
  },

  async duplicate(id: string): Promise<KnowledgeMap> {
    await ready()
    await mockLatency()
    const source = db.all('maps').find((m) => m.id === id)
    if (!source) throw new NotFoundError('Harita')
    const userId = currentUserId()
    if (source.visibility !== 'public' && source.ownerId !== userId) throw new ForbiddenError()
    const now = new Date().toISOString()
    const copy: KnowledgeMap = {
      ...source,
      id: createId('map'),
      ownerId: userId,
      title: source.ownerId === userId ? `${source.title} (kopya)` : source.title,
      visibility: 'draft',
      likes: 0,
      createdAt: now,
      updatedAt: now,
    }
    const graph = db.graph(id)
    db.saveGraph(graph ? { ...graph, mapId: copy.id, savedAt: now } : starterGraph(copy))
    db.save('maps', [copy, ...db.all('maps')])
    return copy
  },
}
