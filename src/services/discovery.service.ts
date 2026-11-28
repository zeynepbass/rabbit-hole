import { CATALOG, CATALOG_BY_SLUG, FEATURED_JOURNEYS } from '@/data/catalog'
import { inferEdgeKind } from '@/lib/graph-kinds'
import { createId } from '@/lib/id'
import type { CatalogTopic, DiscoveryEvent, DiscoveryEventKind, Journey } from '@/types/domain'
import type { GraphNodeRecord } from '@/types/graph'
import { currentUserId } from './auth.service'
import { db, ready } from './db'
import { ForbiddenError, mockLatency, NotFoundError } from './latency'

export interface Suggestion {
  topic: CatalogTopic
  relation: CatalogTopic['links'][number]['relation']
  reason: string
}

export function getCatalogTopic(slug: string) {
  const topic = CATALOG_BY_SLUG.get(slug)
  if (!topic) throw new NotFoundError('Konu')
  return topic
}

export function suggestionsFor(slug: string, exclude: string[] = []): Suggestion[] {
  const topic = getCatalogTopic(slug)
  const seen = new Set([slug, ...exclude])
  const out: Suggestion[] = []
  for (const link of topic.links) {
    const target = CATALOG_BY_SLUG.get(link.to)
    if (target && !seen.has(target.slug)) {
      seen.add(target.slug)
      out.push({ topic: target, relation: link.relation, reason: link.reason })
    }
  }
  for (const other of CATALOG) {
    if (seen.has(other.slug)) continue
    const back = other.links.find((l) => l.to === slug)
    if (back) {
      seen.add(other.slug)
      out.push({ topic: other, relation: back.relation, reason: `${other.title} da ${topic.title} konusuna bağlanıyor` })
    }
  }
  return out
}

export function searchCatalog(query: string) {
  const q = query.trim().toLocaleLowerCase('tr')
  if (!q) return CATALOG
  return CATALOG.filter((t) => `${t.title} ${t.summary} ${t.category}`.toLocaleLowerCase('tr').includes(q))
}

function record(userId: string, kind: DiscoveryEventKind, title: string, detail: string, extra: Partial<DiscoveryEvent> = {}) {
  const event: DiscoveryEvent = {
    id: createId('ev'),
    userId,
    kind,
    title,
    detail,
    mapId: null,
    mapTitle: null,
    topicSlug: null,
    createdAt: new Date().toISOString(),
    ...extra,
  }
  db.save('events', [event, ...db.all('events')])
  return event
}

function ownedJourney(id: string) {
  const userId = currentUserId()
  const rows = db.all('journeys')
  const index = rows.findIndex((j) => j.id === id)
  if (index < 0) throw new NotFoundError('Yolculuk')
  if (rows[index].ownerId !== userId) throw new ForbiddenError()
  return { userId, rows, index }
}

export const discoveryService = {
  async history(): Promise<DiscoveryEvent[]> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    return db
      .all('events')
      .filter((e) => e.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  async recommendations(limit = 3): Promise<Suggestion[]> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    const events = db.all('events').filter((e) => e.userId === userId && e.topicSlug)
    const seen = Array.from(new Set(events.map((e) => e.topicSlug as string)))
    const out: Suggestion[] = []
    const taken = new Set(seen)
    for (const slug of seen) {
      if (!CATALOG_BY_SLUG.has(slug)) continue
      for (const s of suggestionsFor(slug, [...taken])) {
        taken.add(s.topic.slug)
        out.push({ ...s, reason: s.reason.startsWith('Çünkü') ? s.reason : `Çünkü ${getCatalogTopic(slug).title} konusunu keşfettin` })
        if (out.length >= limit) return out
      }
    }
    if (out.length < limit) {
      for (const t of CATALOG) {
        if (taken.has(t.slug) || t.kind !== 'sub') continue
        out.push({ topic: t, relation: 'related', reason: `${t.mapCount} haritada öne çıkıyor` })
        if (out.length >= limit) break
      }
    }
    return out
  },

  async visit(slug: string) {
    await ready()
    const topic = getCatalogTopic(slug)
    const userId = currentUserId()
    const latest = db.all('events').find((e) => e.userId === userId)
    if (latest?.kind === 'visited' && latest.topicSlug === slug) return latest
    return record(userId, 'visited', topic.title, 'gezildi', { topicSlug: slug })
  },

  async listJourneys(): Promise<Journey[]> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    return db
      .all('journeys')
      .filter((j) => j.ownerId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  },

  async getJourney(id: string): Promise<Journey> {
    await ready()
    await mockLatency(60, 140)
    const { rows, index } = ownedJourney(id)
    return rows[index]
  },

  async startJourney(input: { from: string; title?: string; stops?: string[] }): Promise<Journey> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    const first = getCatalogTopic(input.from)
    const stops = input.stops?.length ? input.stops.filter((s) => CATALOG_BY_SLUG.has(s)) : [first.slug]
    const now = new Date().toISOString()
    const journey: Journey = { id: createId('jr'), ownerId: userId, title: input.title ?? `${first.title} ile başlayan yolculuk`, stops, position: 0, createdAt: now, updatedAt: now }
    db.save('journeys', [journey, ...db.all('journeys')])
    record(userId, 'journey', journey.title, 'yolculuk başladı', { topicSlug: first.slug })
    return journey
  },

  async extendJourney(id: string, slug: string): Promise<Journey> {
    await ready()
    await mockLatency(80, 160)
    const topic = getCatalogTopic(slug)
    const { userId, rows, index } = ownedJourney(id)
    const journey = rows[index]
    const stops = journey.stops.slice(0, journey.position + 1)
    if (stops.includes(slug)) throw new Error(`${topic.title} zaten bu yolculukta.`)
    const next: Journey = { ...journey, stops: [...stops, slug], position: stops.length, updatedAt: new Date().toISOString() }
    rows[index] = next
    db.save('journeys', rows)
    record(userId, 'visited', topic.title, 'keşif yolculuğunda', { topicSlug: slug })
    return next
  },

  async setJourneyPosition(id: string, position: number): Promise<Journey> {
    await ready()
    const { rows, index } = ownedJourney(id)
    const journey = rows[index]
    const clamped = Math.max(0, Math.min(position, journey.stops.length - 1))
    const next = { ...journey, position: clamped, updatedAt: new Date().toISOString() }
    rows[index] = next
    db.save('journeys', rows)
    return next
  },

  async deleteJourney(id: string): Promise<void> {
    await ready()
    await mockLatency()
    const { rows, index } = ownedJourney(id)
    rows.splice(index, 1)
    db.save('journeys', rows)
  },

  async addTopicToMap(mapId: string, slug: string, connectTo?: string): Promise<{ added: boolean; mapTitle: string }> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    const topic = getCatalogTopic(slug)
    const maps = db.all('maps')
    const mapIndex = maps.findIndex((m) => m.id === mapId)
    if (mapIndex < 0) throw new NotFoundError('Harita')
    if (maps[mapIndex].ownerId !== userId) throw new ForbiddenError()
    const graph = db.graph(mapId) ?? { mapId, version: 1 as const, nodes: [], edges: [], savedAt: '' }
    const norm = (s: string) => s.toLocaleLowerCase('tr')
    if (graph.nodes.some((n) => norm(n.data.label) === norm(topic.title))) return { added: false, mapTitle: maps[mapIndex].title }

    const anchorTitle = connectTo ? CATALOG_BY_SLUG.get(connectTo)?.title : undefined
    const anchor = (anchorTitle && graph.nodes.find((n) => norm(n.data.label) === norm(anchorTitle))) || graph.nodes.find((n) => n.data.kind === 'main') || graph.nodes[0]
    const now = new Date().toISOString()
    const angle = Math.random() * Math.PI * 2
    const node: GraphNodeRecord = {
      id: createId('n'),
      position: anchor ? { x: Math.round(anchor.position.x + Math.cos(angle) * 220), y: Math.round(anchor.position.y + Math.sin(angle) * 180) } : { x: 0, y: 0 },
      data: { label: topic.title, kind: topic.kind === 'main' && graph.nodes.length ? 'sub' : topic.kind, description: topic.summary, createdAt: now, updatedAt: now, size: 'M', status: 'exploring' },
    }
    const edges = anchor
      ? [...graph.edges, { id: createId('e'), source: anchor.id, target: node.id, data: { kind: anchorTitle ? 'leads' as const : inferEdgeKind(anchor.data.kind, node.data.kind) } }]
      : graph.edges
    const nodes = [...graph.nodes, node]
    db.saveGraph({ ...graph, nodes, edges, savedAt: now })
    maps[mapIndex] = { ...maps[mapIndex], nodeCount: nodes.length, edgeCount: edges.length, updatedAt: now }
    db.save('maps', maps)
    record(userId, 'added', topic.title, 'haritana eklendi', { mapId, mapTitle: maps[mapIndex].title, topicSlug: slug })
    return { added: true, mapTitle: maps[mapIndex].title }
  },

  featuredJourneys() {
    return FEATURED_JOURNEYS
  },
}
