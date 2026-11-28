import { createId } from '@/lib/id'
import type { MapCategory, Topic } from '@/types/domain'
import type { NodeKind } from '@/types/graph'
import { currentUserId } from './auth.service'
import { db, ready } from './db'
import { mockLatency, NotFoundError } from './latency'

export interface TopicInput {
  title: string
  description: string
  category: MapCategory
  kind: NodeKind
}

function owned() {
  const userId = currentUserId()
  return { userId, rows: db.all('topics') }
}

function find(rows: Topic[], userId: string, id: string) {
  const index = rows.findIndex((t) => t.id === id && t.ownerId === userId)
  if (index < 0) throw new NotFoundError('Konu')
  return index
}

export const topicsService = {
  async list(): Promise<Topic[]> {
    await ready()
    await mockLatency()
    const { userId, rows } = owned()
    return rows.filter((t) => t.ownerId === userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  },

  async get(id: string): Promise<Topic> {
    await ready()
    await mockLatency(60, 140)
    const { userId, rows } = owned()
    return rows[find(rows, userId, id)]
  },

  async create(input: TopicInput): Promise<Topic> {
    await ready()
    await mockLatency()
    const { userId, rows } = owned()
    const title = input.title.trim()
    if (rows.some((t) => t.ownerId === userId && t.title.toLocaleLowerCase('tr') === title.toLocaleLowerCase('tr'))) {
      throw new Error(`“${title}” adında bir konun zaten var.`)
    }
    const now = new Date().toISOString()
    const topic: Topic = { ...input, title, id: createId('tp'), ownerId: userId, relatedIds: [], favorite: false, createdAt: now, updatedAt: now }
    db.save('topics', [topic, ...rows])
    return topic
  },

  async update(id: string, patch: Partial<TopicInput> & { favorite?: boolean }): Promise<Topic> {
    await ready()
    await mockLatency()
    const { userId, rows } = owned()
    const index = find(rows, userId, id)
    const next = { ...rows[index], ...patch, updatedAt: new Date().toISOString() }
    rows[index] = next
    db.save('topics', rows)
    return next
  },

  async remove(id: string): Promise<void> {
    await ready()
    await mockLatency()
    const { userId, rows } = owned()
    find(rows, userId, id)
    db.save(
      'topics',
      rows.filter((t) => t.id !== id).map((t) => (t.relatedIds.includes(id) ? { ...t, relatedIds: t.relatedIds.filter((r) => r !== id) } : t)),
    )
  },

  async setLink(a: string, b: string, linked: boolean): Promise<void> {
    await ready()
    await mockLatency(60, 140)
    if (a === b) throw new Error('Bir konu kendisine bağlanamaz.')
    const { userId, rows } = owned()
    const ia = find(rows, userId, a)
    const ib = find(rows, userId, b)
    const toggle = (list: string[], id: string) => (linked ? Array.from(new Set([...list, id])) : list.filter((x) => x !== id))
    rows[ia] = { ...rows[ia], relatedIds: toggle(rows[ia].relatedIds, b) }
    rows[ib] = { ...rows[ib], relatedIds: toggle(rows[ib].relatedIds, a) }
    db.save('topics', rows)
  },
}
