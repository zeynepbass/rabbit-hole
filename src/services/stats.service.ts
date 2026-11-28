import type { NodeKind } from '@/types/graph'
import { currentUserId } from './auth.service'
import { db, ready } from './db'
import { mockLatency } from './latency'

export const HEATMAP_WEEKS = 15

export interface UniverseSummary {
  mapCount: number
  nodes: number
  edges: number
  byKind: Record<NodeKind, number>
  activity: { date: string; count: number }[]
  thisMonth: { nodes: number; questions: number; discoveries: number; connections: number }
  connectionsTrend: number | null
}

const dayKey = (d: Date) => d.toISOString().slice(0, 10)

export const statsService = {
  async summary(now = new Date()): Promise<UniverseSummary> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    const maps = db.all('maps').filter((m) => m.ownerId === userId)
    const byKind: Record<NodeKind, number> = { main: 0, sub: 0, concept: 0, question: 0, discovery: 0, reference: 0 }
    let nodes = 0
    let edges = 0
    for (const m of maps) {
      const g = db.graph(m.id)
      if (!g) continue
      nodes += g.nodes.length
      edges += g.edges.length
      for (const n of g.nodes) byKind[n.data.kind]++
    }

    const events = db.all('events').filter((e) => e.userId === userId)
    const counts = new Map<string, number>()
    for (const e of events) {
      const k = dayKey(new Date(e.createdAt))
      counts.set(k, (counts.get(k) ?? 0) + 1)
    }
    const start = new Date(now)
    start.setUTCHours(0, 0, 0, 0)
    start.setUTCDate(start.getUTCDate() - (HEATMAP_WEEKS * 7 - 1))
    const activity = Array.from({ length: HEATMAP_WEEKS * 7 }, (_, i) => {
      const d = new Date(start)
      d.setUTCDate(start.getUTCDate() + i)
      const k = dayKey(d)
      return { date: k, count: counts.get(k) ?? 0 }
    })

    const monthAgo = now.getTime() - 30 * 86_400_000
    const twoMonthsAgo = now.getTime() - 60 * 86_400_000
    const inRange = (from: number, to: number) => events.filter((e) => {
      const t = new Date(e.createdAt).getTime()
      return t >= from && t < to
    })
    const recent = inRange(monthAgo, now.getTime() + 1)
    const previous = inRange(twoMonthsAgo, monthAgo)
    const conn = (list: typeof events) => list.filter((e) => e.kind === 'connection').length
    const prevConn = conn(previous)
    return {
      mapCount: maps.length,
      nodes,
      edges,
      byKind,
      activity,
      thisMonth: {
        nodes: recent.filter((e) => e.kind === 'added').length,
        questions: recent.filter((e) => e.kind === 'question').length,
        discoveries: recent.filter((e) => e.kind === 'visited').length,
        connections: conn(recent),
      },
      connectionsTrend: prevConn ? Math.round(((conn(recent) - prevConn) / prevConn) * 100) : null,
    }
  },
}
