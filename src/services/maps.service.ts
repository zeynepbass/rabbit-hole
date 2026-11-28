import { createId } from '@/lib/id'
import type { KnowledgeMap, MapCategory, MapCover, Visibility } from '@/types/domain'
import type { GraphDocument } from '@/types/graph'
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

function starterGraph(map: KnowledgeMap): GraphDocument {
  const now = new Date().toISOString()
  return {
    mapId: map.id,
    version: 1,
    savedAt: now,
    edges: [],
    nodes: [
      {
        id: createId('n'),
        position: { x: 0, y: 0 },
        data: { label: map.title, kind: 'main', description: map.description, createdAt: now, updatedAt: now, size: 'M', status: 'exploring' },
      },
    ],
  }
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

  async create(input: MapInput): Promise<KnowledgeMap> {
    await ready()
    await mockLatency()
    const now = new Date().toISOString()
    const map: KnowledgeMap = { ...input, id: createId('map'), ownerId: currentUserId(), nodeCount: 1, edgeCount: 0, likes: 0, createdAt: now, updatedAt: now }
    db.saveGraph(starterGraph(map))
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
