import { NodeChangeset } from '@xyflow/react'
import { buildPsychologyGraph } from '@/data/psychology-graph'
import type { GraphNodeRecord } from '@/types/graph'
import type { TopicNode } from '../types'
import { useEditorStore } from './editor-store'

const store = () => useEditorStore.getState()

function loadPsychology(readOnly = false) {
  const g = buildPsychologyGraph('2026-11-27T00:00:00Z')
  store().load({ mapId: 'm1', ...g }, readOnly)
  return g
}

describe('editör deposu', () => {
  beforeEach(() => loadPsychology())

  it('düğümleri ve kenarları React Flow öğeleri olarak yükler', () => {
    expect(store().nodes).toHaveLength(23)
    expect(store().edges).toHaveLength(28)
    expect(store().nodes[0].type).toBe('topic')
  })

  it('çıkarılan ilişkiyle üst düğüme bağlı bir düğüm ekler ve satır içi adlandırmayı başlatır', () => {
    const id = store().addNode({ kind: 'question', position: { x: 0, y: 0 }, connectFrom: 'psy-s2' })
    expect(store().nodes).toHaveLength(24)
    expect(store().edges.at(-1)).toMatchObject({ source: 'psy-s2', target: id, data: { kind: 'questions' } })
    expect(store().editingId).toBe(id)
    expect(store().selectedId).toBe(id)
  })

  it('düğüm verisini günceller, değişiklik yapmayan güncellemeleri geçmişe yazmaz', () => {
    store().updateNode('psy-s2', { label: 'Karar Bilimi' })
    expect(store().nodes.find((n) => n.id === 'psy-s2')?.data.label).toBe('Karar Bilimi')
    const past = store().past.length
    store().updateNode('psy-s2', { label: 'Karar Bilimi' })
    expect(store().past.length).toBe(past)
  })

  it('düğümleri bağlı kenarlarıyla birlikte siler', () => {
    const removedEdges = store().deleteNodes(['psy-s2'])
    expect(removedEdges).toBe(6)
    expect(store().nodes.some((n) => n.id === 'psy-s2')).toBe(false)
    expect(store().edges.some((e) => e.source === 'psy-s2' || e.target === 'psy-s2')).toBe(false)
  })

  it('kendine, yinelenen ve ters yönde yinelenen bağlantıları engeller', () => {
    expect(store().connect('psy-m', 'psy-m')).toEqual({ ok: false, reason: 'Bir düğüm kendisine bağlanamaz.' })
    expect(store().connect('psy-m', 'psy-s1').ok).toBe(false)
    expect(store().connect('psy-s1', 'psy-m').ok).toBe(false)
    expect(store().connect('psy-c1', 'psy-c9', 'related').ok).toBe(true)
    expect(store().edges).toHaveLength(29)
  })

  it('bekleyen bağlantıyı çıkarılan türle açar ve seçilen türle onaylar', () => {
    expect(store().requestConnection('psy-c1', 'psy-q1').ok).toBe(true)
    expect(store().pendingConnection).toMatchObject({ kind: 'questions' })
    expect(store().confirmConnection('related')).toBeNull()
    expect(store().edges.at(-1)?.data?.kind).toBe('related')
  })

  it('kenarları değiştirir ve siler', () => {
    const edge = store().edges[0]
    store().setEdgeKind(edge.id, 'leads')
    expect(store().edges[0].data?.kind).toBe('leads')
    store().deleteEdges([edge.id])
    expect(store().edges).toHaveLength(27)
  })

  it('bir dizi işlemi geri alır ve yineler', () => {
    store().addNode({ kind: 'concept', position: { x: 1, y: 1 }, label: 'A' })
    store().deleteNodes(['psy-m'])
    expect(store().nodes).toHaveLength(23)
    store().undo()
    expect(store().nodes.some((n) => n.id === 'psy-m')).toBe(true)
    store().undo()
    expect(store().nodes).toHaveLength(23)
    expect(store().nodes.some((n) => n.data.label === 'A')).toBe(false)
    store().redo()
    expect(store().nodes.some((n) => n.data.label === 'A')).toBe(true)
    store().addNode({ kind: 'concept', position: { x: 2, y: 2 }, label: 'B' })
    expect(store().future).toHaveLength(0)
  })

  it('bir sürüklemeyi tek geçmiş kaydı olarak tutar', () => {
    store().beginDrag()
    for (let i = 1; i <= 5; i++) {
      store().applyNodeChanges(new NodeChangeset<TopicNode>([{ id: 'psy-m', type: 'position', position: { x: i * 10, y: 0 }, dragging: true }]))
    }
    store().endDrag()
    expect(store().past).toHaveLength(1)
    store().undo()
    expect(store().nodes.find((n) => n.id === 'psy-m')?.position).toEqual({ x: 0, y: 0 })
  })

  it('odak komşuluğunu, etkin kenarları ve arama eşleşmelerini hesaplar', () => {
    store().select('psy-s2')
    expect(store().activeEdgeIds.size).toBe(6)
    store().toggleFocusMode()
    expect(store().focusSet?.has('psy-s3')).toBe(true)
    expect(store().focusSet?.has('psy-c9')).toBe(false)
    store().setSearch('kahneman')
    expect(store().matches).toEqual(['psy-s2', 'psy-r1', 'psy-r2'])
  })

  it('salt okunur modda değişiklikleri reddeder', () => {
    loadPsychology(true)
    expect(store().addNode({ kind: 'concept', position: { x: 0, y: 0 } })).toBeNull()
    expect(store().connect('psy-c1', 'psy-c9').ok).toBe(false)
    store().deleteNodes(['psy-m'])
    expect(store().nodes).toHaveLength(23)
  })

  it('büyük graflarda hızlı kalır', () => {
    const ts = '2026-11-27T00:00:00Z'
    const nodes: GraphNodeRecord[] = Array.from({ length: 1200 }, (_, i) => ({
      id: `n${i}`,
      position: { x: (i % 40) * 80, y: Math.floor(i / 40) * 80 },
      data: { label: `Düğüm ${i}`, kind: i === 0 ? 'main' : 'concept', createdAt: ts, updatedAt: ts },
    }))
    const edges = nodes.slice(1).map((n, i) => ({ id: `e${i}`, source: 'n0', target: n.id, data: { kind: 'contains' as const } }))
    const start = performance.now()
    store().load({ mapId: 'big', nodes, edges }, false)
    for (let i = 0; i < 50; i++) store().addNode({ kind: 'concept', position: { x: i, y: i }, connectFrom: 'n0', rename: false })
    store().select('n0')
    store().setSearch('Düğüm 11')
    store().undo()
    expect(performance.now() - start).toBeLessThan(1500)
    expect(store().nodes).toHaveLength(1249)
  })
})
