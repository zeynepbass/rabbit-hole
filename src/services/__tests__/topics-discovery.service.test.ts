import { CATALOG, CATALOG_BY_SLUG, FEATURED_JOURNEYS } from '@/data/catalog'
import { discoveryService, suggestionsFor } from '../discovery.service'
import { graphService } from '../graph.service'
import { topicsService } from '../topics.service'
import { signInDemo } from './helpers'

describe('catalog integrity', () => {
  it('only links to existing topics and has unique slugs', () => {
    expect(CATALOG_BY_SLUG.size).toBe(CATALOG.length)
    for (const t of CATALOG) for (const l of t.links) expect(CATALOG_BY_SLUG.has(l.to), `${t.slug} → ${l.to}`).toBe(true)
    for (const j of FEATURED_JOURNEYS) for (const s of j.stops) expect(CATALOG_BY_SLUG.has(s)).toBe(true)
  })

  it('suggests linked and back-linked topics without duplicates', () => {
    const slugs = suggestionsFor('karar-verme').map((s) => s.topic.slug)
    expect(slugs[0]).toBe('davranissal-ekonomi')
    expect(slugs).toContain('bilissel-onyargilar')
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('topicsService', () => {
  beforeEach(signInDemo)

  it('creates, links symmetrically, unlinks on delete', async () => {
    const a = await topicsService.create({ title: 'Ayna Nöronlar', description: '', category: 'Bilim', kind: 'concept' })
    await expect(topicsService.create({ title: 'ayna nöronlar', description: '', category: 'Bilim', kind: 'concept' })).rejects.toThrow('zaten')
    await topicsService.setLink(a.id, 'tp_karar', true)
    expect((await topicsService.get('tp_karar')).relatedIds).toContain(a.id)
    await topicsService.remove(a.id)
    expect((await topicsService.get('tp_karar')).relatedIds).not.toContain(a.id)
    await expect(topicsService.setLink('tp_karar', 'tp_karar', true)).rejects.toThrow('kendisine')
  })
})

describe('discoveryService', () => {
  beforeEach(signInDemo)

  it('extends a journey from the current stop and records history', async () => {
    const journey = await discoveryService.startJourney({ from: 'entropi' })
    const next = await discoveryService.extendJourney(journey.id, 'bilgi-kurami')
    expect(next.stops).toEqual(['entropi', 'bilgi-kurami'])
    expect(next.position).toBe(1)
    await expect(discoveryService.extendJourney(journey.id, 'entropi')).rejects.toThrow('zaten')
    const history = await discoveryService.history()
    expect(history[0]).toMatchObject({ kind: 'visited', topicSlug: 'bilgi-kurami' })
  })

  it('adds a discovered topic to a map once, connected to the previous stop', async () => {
    const result = await discoveryService.addTopicToMap('map_zihin', 'noroekonomi', 'karar-verme')
    expect(result.added).toBe(true)
    const graph = await graphService.load('map_zihin')
    const node = graph.nodes.find((n) => n.data.label === 'Nöroekonomi')
    const anchor = graph.nodes.find((n) => n.data.label === 'Karar Verme')
    expect(graph.edges.some((e) => e.source === anchor?.id && e.target === node?.id && e.data.kind === 'leads')).toBe(true)
    expect((await discoveryService.addTopicToMap('map_zihin', 'noroekonomi')).added).toBe(false)
  })

  it('recommends topics based on what the user explored', async () => {
    const recs = await discoveryService.recommendations(3)
    expect(recs).toHaveLength(3)
    expect(recs[0].reason).toMatch(/^Çünkü/)
  })
})
