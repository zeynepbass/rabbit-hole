import type { EdgeKind, GraphEdgeRecord, GraphNodeRecord, NodeKind } from '@/types/graph'

type Raw = [id: string, kind: NodeKind, x: number, y: number, label: string, description?: string]

const RAW_NODES: Raw[] = [
  ['m', 'main', 500, 350, 'Psikoloji', 'Zihnin ve davranışın bilimi. Her yolculuk burada başladı.'],
  ['s1', 'sub', 300, 225, 'Bilişsel Önyargılar', 'Zihnin aldığı kestirmeler ve onların bedeli.'],
  ['s2', 'sub', 690, 225, 'Karar Verme', 'Belirsizlik altında seçeneklerin nasıl tartıldığını; sezgi ile akıl yürütmenin bu süreçte nasıl iş birliği yaptığını ve zaman zaman nasıl çatıştığını inceler.'],
  ['s3', 'sub', 755, 470, 'Davranışsal Ekonomi', 'İnsanların ekonomik kararlarda neden “rasyonel” modelden saptığını inceler.'],
  ['s4', 'sub', 300, 490, 'Bellek', 'Hatırlamanın yeniden inşa eden doğası.'],
  ['s5', 'sub', 515, 575, 'Duygular', 'Duyguların algı ve kararlar üzerindeki etkisi.'],
  ['c1', 'concept', 160, 150, 'Çapa Etkisi'],
  ['c2', 'concept', 175, 300, 'Onay Yanlılığı'],
  ['c3', 'concept', 350, 95, 'Mevcudiyet Sezgisi'],
  ['c4', 'concept', 610, 100, 'Sistem 1 · Sistem 2'],
  ['c5', 'concept', 830, 150, 'Sezgisel Kestirimler'],
  ['c6', 'concept', 905, 415, 'Kayıp Kaçınma', 'Kayıpların, eşdeğer kazançlardan yaklaşık iki kat daha güçlü hissedilmesi.'],
  ['c7', 'concept', 885, 560, 'Dürtme (Nudge)'],
  ['c8', 'concept', 700, 640, 'Prospekt Teorisi'],
  ['c9', 'concept', 150, 545, 'Yanlış Anılar'],
  ['c10', 'concept', 300, 640, 'Çalışma Belleği'],
  ['q1', 'question', 860, 300, 'Özgür irade bir yanılsama mı?'],
  ['q2', 'question', 140, 420, 'Önyargılar evrimsel mi?'],
  ['d1', 'discovery', 960, 230, 'Seçim Paradoksu'],
  ['d2', 'discovery', 500, 690, 'Duygu Sezgisi'],
  ['r1', 'reference', 470, 45, 'Kahneman, 2011'],
  ['r2', 'reference', 120, 205, 'Tversky & Kahneman, 1974'],
  ['r3', 'reference', 950, 650, 'Thaler & Sunstein, 2008'],
]

const RAW_EDGES: [string, string, EdgeKind][] = [
  ['m', 's1', 'contains'], ['m', 's2', 'contains'], ['m', 's3', 'contains'], ['m', 's4', 'contains'], ['m', 's5', 'contains'],
  ['s1', 'c1', 'contains'], ['s1', 'c2', 'contains'], ['s1', 'c3', 'contains'], ['s2', 'c4', 'contains'], ['s2', 'c5', 'contains'],
  ['s3', 'c6', 'contains'], ['s3', 'c7', 'contains'], ['s3', 'c8', 'contains'], ['s4', 'c9', 'contains'], ['s4', 'c10', 'contains'],
  ['s1', 's2', 'leads'], ['s2', 's3', 'leads'], ['c1', 'c8', 'related'], ['c3', 'c5', 'related'], ['s5', 'd2', 'contains'],
  ['s4', 'c2', 'related'], ['s2', 'q1', 'questions'], ['s1', 'q2', 'questions'], ['c5', 'd1', 'contains'], ['c6', 'q1', 'related'],
  ['c4', 'r1', 'cites'], ['c1', 'r2', 'cites'], ['c7', 'r3', 'cites'],
]

export function buildPsychologyGraph(timestamp: string) {
  const nodes: GraphNodeRecord[] = RAW_NODES.map(([id, kind, x, y, label, description]) => ({
    id: `psy-${id}`,
    position: { x: (x - 500) * 1.5, y: (y - 350) * 1.5 },
    data: {
      label,
      kind,
      description,
      createdAt: timestamp,
      updatedAt: timestamp,
      size: 'M',
      status: id === 's1' ? 'done' : 'exploring',
      ...(id === 's2'
        ? {
            thought: 'Her kararın ardında görünmez bir varsayılan var. O varsayılanı kim belirliyor?',
            notes: 'Sistem 1 hızlı ve sezgisel; Sistem 2 yavaş ve emek isteyen. Kararlarımızın çoğu ilkinin ürünü.',
            sources: ['Kahneman, D. (2011). Hızlı ve Yavaş Düşünme', 'Thaler & Sunstein (2008). Nudge'],
          }
        : {}),
    },
  }))
  const edges: GraphEdgeRecord[] = RAW_EDGES.map(([a, b, kind], i) => ({
    id: `psy-e${i}`,
    source: `psy-${a}`,
    target: `psy-${b}`,
    data: { kind },
  }))
  return { nodes, edges }
}
