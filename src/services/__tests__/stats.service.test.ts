import { mapsService } from '../maps.service'
import { graphService } from '../graph.service'
import { HEATMAP_WEEKS, statsService } from '../stats.service'
import { signInDemo } from './helpers'

describe('statsService', () => {
  beforeEach(signInDemo)

  it('kullanıcı evrenini haritalar genelinde toplar', async () => {
    const s = await statsService.summary()
    expect(s.mapCount).toBe(6)
    expect(s.byKind.main).toBe(6)
    expect(s.nodes).toBe(Object.values(s.byKind).reduce((a, b) => a + b, 0))
    expect(s.activity).toHaveLength(HEATMAP_WEEKS * 7)
    expect(s.activity.some((d) => d.count > 0)).toBe(true)
  })

  it('bir sorudan veya kaynaktan harita oluşturur', async () => {
    const q = await mapsService.create({ title: 'Neden rüya görürüz?', description: '', category: 'Bilim', visibility: 'private', cover: { type: 'constellation', seed: 1 } }, { rootKind: 'question' })
    expect((await graphService.load(q.id)).nodes[0].data.kind).toBe('question')
    const r = await mapsService.create({ title: 'Hızlı ve Yavaş', description: '', category: 'Psikoloji', visibility: 'private', cover: { type: 'constellation', seed: 2 } }, { reference: 'Kahneman, 2011' })
    const g = await graphService.load(r.id)
    expect(g.nodes.map((n) => n.data.kind)).toEqual(['main', 'reference'])
    expect(r).toMatchObject({ nodeCount: 2, edgeCount: 1 })
  })
})
