import { authService } from '../auth.service'
import { graphService, parseGraphFile } from '../graph.service'
import { mapsService } from '../maps.service'
import { signInDemo } from './helpers'

describe('mapsService + graphService', () => {
  beforeEach(signInDemo)

  it('lists the demo user maps with counts derived from stored graphs', async () => {
    const maps = await mapsService.listMine()
    const zihin = maps.find((m) => m.id === 'map_zihin')
    expect(zihin).toMatchObject({ nodeCount: 23, edgeCount: 28 })
    expect(maps.every((m) => m.ownerId === 'u_zeynep')).toBe(true)
  })

  it('creates a map with a starter node, saves the graph and reloads it', async () => {
    const map = await mapsService.create({ title: 'Kara Delikler', description: '', category: 'Bilim', visibility: 'private', cover: { type: 'constellation', seed: 3 } })
    const loaded = await graphService.load(map.id)
    expect(loaded.nodes).toHaveLength(1)
    expect(loaded.nodes[0].data).toMatchObject({ label: 'Kara Delikler', kind: 'main' })

    const extra = { ...loaded.nodes[0], id: 'n2', data: { ...loaded.nodes[0].data, label: 'Olay Ufku', kind: 'concept' as const } }
    await graphService.save(map.id, [...loaded.nodes, extra], [{ id: 'e1', source: loaded.nodes[0].id, target: 'n2', data: { kind: 'contains' } }])
    const again = await graphService.load(map.id)
    expect(again.nodes.map((n) => n.data.label)).toEqual(['Kara Delikler', 'Olay Ufku'])
    expect((await mapsService.get(map.id)).edgeCount).toBe(1)
  })

  it('updates and deletes owned maps but forbids editing others', async () => {
    const updated = await mapsService.update('map_zihin', { title: 'Zihnin Kestirmeleri' })
    expect(updated.title).toBe('Zihnin Kestirmeleri')
    await expect(mapsService.update('map_bilinc', { title: 'x' })).rejects.toThrow('yetkin yok')
    await mapsService.remove('map_stoa')
    await expect(mapsService.get('map_stoa')).rejects.toThrow('bulunamadı')
  })

  it('hides private maps of other users', async () => {
    await authService.logout()
    await authService.register({ name: 'Başka', username: 'baska', email: 'baska@example.com', password: 'Merak2026!' })
    await expect(mapsService.get('map_zihin')).rejects.toThrow('yetkin yok')
    const publicMaps = await mapsService.listPublic({ category: 'Doğa' })
    expect(publicMaps.map((m) => m.title)).toEqual(['Ormanların Gizli Ağı', 'Mantar Ağları'])
  })
})

describe('parseGraphFile', () => {
  const node = (id: string) => ({ id, position: { x: 0, y: 0 }, data: { label: id, kind: 'concept', createdAt: 'x', updatedAt: 'x' } })

  it('accepts a valid export', () => {
    const doc = parseGraphFile(JSON.stringify({ version: 1, nodes: [node('a'), node('b')], edges: [{ id: 'e', source: 'a', target: 'b', data: { kind: 'related' } }] }))
    expect(doc.nodes).toHaveLength(2)
  })

  it('rejects invalid JSON, unknown kinds and dangling edges', () => {
    expect(() => parseGraphFile('{nope')).toThrow('JSON')
    expect(() => parseGraphFile(JSON.stringify({ version: 1, nodes: [{ ...node('a'), data: { ...node('a').data, kind: 'planet' } }], edges: [] }))).toThrow()
    expect(() => parseGraphFile(JSON.stringify({ version: 1, nodes: [node('a')], edges: [{ id: 'e', source: 'a', target: 'zz', data: { kind: 'related' } }] }))).toThrow('var olmayan')
  })
})
