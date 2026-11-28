import type { DiscoveryEvent, Journey, KnowledgeMap, Topic, User } from '@/types/domain'
import type { GraphDocument } from '@/types/graph'
import { buildRadialGraph, type BranchSpec } from './graph-builder'
import { buildPsychologyGraph } from './psychology-graph'

export const DEMO_USER_ID = 'u_zeynep'
export const DEMO_CREDENTIALS = { email: 'demo@rabbithole.app', password: 'merak-2026' } as const

const DAY = 86_400_000
const HOUR = 3_600_000

export function buildSeed(now: number) {
  const ago = (ms: number) => new Date(now - ms).toISOString()

  const users: User[] = [
    {
      id: DEMO_USER_ID,
      name: 'Zeynep Baş',
      username: 'zeynepbas',
      email: DEMO_CREDENTIALS.email,
      bio: 'Bir sorudan diğerine atlayan meraklı bir zihin. Psikoloji, zaman ve dil arasındaki bağlantıların peşindeyim.',
      avatarUrl: null,
      location: 'İstanbul',
      website: 'https://github.com/zeynepbass',
      createdAt: ago(240 * DAY),
    },
    { id: 'u_deniz', name: 'Deniz Aksoy', username: 'denizaksoy', email: 'deniz@example.com', bio: 'Fizik, bilgi ve zaman üzerine notlar.', avatarUrl: '/images/avatar-02.png', location: 'Ankara', website: '', createdAt: ago(400 * DAY) },
    { id: 'u_elif', name: 'Elif Yıldız', username: 'elifyildiz', email: 'elif@example.com', bio: 'Bilinç felsefesi okuru.', avatarUrl: '/images/avatar-03.png', location: 'İzmir', website: '', createdAt: ago(300 * DAY) },
    { id: 'u_kerem', name: 'Kerem Aktaş', username: 'keremaktas', email: 'kerem@example.com', bio: 'Ormanlar ve ağlar.', avatarUrl: '/images/avatar-04.png', location: 'Bursa', website: '', createdAt: ago(200 * DAY) },
    { id: 'u_selin', name: 'Selin Kaya', username: 'selinkaya', email: 'selin@example.com', bio: 'Müzik ve matematik arasında.', avatarUrl: '/images/avatar-05.png', location: 'Eskişehir', website: '', createdAt: ago(150 * DAY) },
  ]

  const branchSets: Record<string, { main: string; branches: BranchSpec[] }> = {
    kozmos: {
      main: 'Kozmosun Dili',
      branches: [
        { label: 'Işık', leaves: [['Kırmızıya Kayma', 'concept'], ['Spektroskopi', 'concept'], ['Işık hızı neden sınır?', 'question']] },
        { label: 'Kütleçekim', leaves: [['Uzay-zaman Eğriliği', 'concept'], ['Kara Delikler', 'concept'], ['Einstein, 1915', 'reference']] },
        { label: 'Kozmik Evrim', leaves: [['Büyük Patlama', 'concept'], ['Kozmik Arka Plan Işıması', 'discovery']] },
        { label: 'Matematik', leaves: [['Simetri', 'concept'], ['Evren matematik mi konuşuyor?', 'question']] },
        { label: 'Zaman', leaves: [['Entropi', 'concept'], ['Zamanın Oku', 'concept']] },
      ],
    },
    bizans: {
      main: 'Bizans Işıkları',
      branches: [
        { label: 'Mozaik Sanatı', leaves: [['Altın Tessera', 'concept'], ['Ayasofya Mozaikleri', 'discovery']] },
        { label: 'İkonografi', leaves: [['İkonakırıcılık', 'concept'], ['Görüntü neden tehlikeliydi?', 'question']] },
        { label: 'Mimari', leaves: [['Pandantif Kubbe', 'concept'], ['Procopius, Binalar', 'reference']] },
        { label: 'Işık ve Mekân', leaves: [['Işığın Teolojisi', 'concept']] },
      ],
    },
    mantar: {
      main: 'Mantar Ağları',
      branches: [
        { label: 'Mikoriza', leaves: [['Simbiyoz', 'concept'], ['Karbon Takası', 'concept'], ['Simard, 1997', 'reference']] },
        { label: 'Ağ Bilimi', leaves: [['Merkez Düğümler', 'concept'], ['Ana Ağaçlar', 'discovery']] },
        { label: 'İletişim', leaves: [['Kimyasal Sinyaller', 'concept'], ['Ağaçlar konuşur mu?', 'question']] },
        { label: 'Ekoloji', leaves: [['Toprak Sağlığı', 'concept'], ['Ayrışma', 'concept']] },
      ],
    },
    zaman: {
      main: 'Zamanın Oku',
      branches: [
        { label: 'Termodinamik', leaves: [['Entropi', 'concept'], ['Boltzmann, 1877', 'reference']] },
        { label: 'Algı', leaves: [['Öznel Zaman', 'concept'], ['Zaman neden hızlanıyor?', 'question']] },
        { label: 'Kozmoloji', leaves: [['Düşük Entropili Başlangıç', 'discovery']] },
        { label: 'Bellek', leaves: [['Geleceği neden hatırlamayız?', 'question']] },
      ],
    },
    stoa: {
      main: 'Stoacılığın Haritası',
      branches: [
        { label: 'Kontrol İkiliği', leaves: [['Epiktetos', 'reference'], ['Kabul', 'concept']] },
        { label: 'Erdem', leaves: [['Bilgelik', 'concept'], ['Cesaret', 'concept']] },
        { label: 'Pratikler', leaves: [['Premeditatio Malorum', 'concept'], ['Akşam Muhasebesi', 'discovery']] },
      ],
    },
    bilinc: {
      main: 'Bilincin Kıyıları',
      branches: [
        { label: 'Zor Problem', leaves: [['Qualia', 'concept'], ['Chalmers, 1995', 'reference']] },
        { label: 'Uyku', leaves: [['Rüyalar neden unutulur?', 'question'], ['REM', 'concept']] },
        { label: 'Dikkat', leaves: [['Küresel Çalışma Alanı', 'concept']] },
        { label: 'Benlik', leaves: [['Benlik bir hikâye mi?', 'question'], ['Varsayılan Mod Ağı', 'discovery']] },
      ],
    },
    dil: {
      main: 'Dilin Doğuşu',
      branches: [
        { label: 'Evrim', leaves: [['FOXP2', 'concept'], ['Jest Kuramı', 'concept']] },
        { label: 'Edinim', leaves: [['Kritik Dönem', 'concept'], ['Çocuklar dili nasıl çözer?', 'question']] },
        { label: 'Yapı', leaves: [['Evrensel Dilbilgisi', 'concept'], ['Chomsky, 1957', 'reference']] },
        { label: 'Bilgi', leaves: [['Zipf Yasası', 'discovery']] },
      ],
    },
    orman: {
      main: 'Ormanların Gizli Ağı',
      branches: [
        { label: 'Kökler', leaves: [['Mikoriza', 'concept']] },
        { label: 'Haberleşme', leaves: [['Uçucu Bileşikler', 'concept'], ['Ormanın hafızası var mı?', 'question']] },
        { label: 'Ekosistem', leaves: [['Biyoçeşitlilik', 'concept'], ['Wohlleben, 2015', 'reference']] },
      ],
    },
    muzik: {
      main: 'Müziğin Matematiği',
      branches: [
        { label: 'Harmonik Seriler', leaves: [['Pisagor Akordu', 'concept'], ['Frekans Oranları', 'concept']] },
        { label: 'Ritim', leaves: [['Poliritm', 'concept'], ['Öklid Ritimleri', 'discovery']] },
        { label: 'Algı', leaves: [['Neden bazı akorlar hüzünlü?', 'question']] },
        { label: 'Kaynaklar', leaves: [['Benson, 2006', 'reference']] },
      ],
    },
  }

  const graphs: GraphDocument[] = []
  const counts = new Map<string, { nodeCount: number; edgeCount: number }>()
  const addGraph = (mapId: string, g: Pick<GraphDocument, 'nodes' | 'edges'>, savedAt: string) => {
    graphs.push({ mapId, version: 1, nodes: g.nodes, edges: g.edges, savedAt })
    counts.set(mapId, { nodeCount: g.nodes.length, edgeCount: g.edges.length })
  }

  addGraph('map_zihin', buildPsychologyGraph(ago(2 * HOUR)), ago(2 * HOUR))
  const radialMaps: [string, keyof typeof branchSets, number][] = [
    ['map_kozmos', 'kozmos', DAY],
    ['map_bizans', 'bizans', 3 * DAY],
    ['map_mantar', 'mantar', 7 * DAY],
    ['map_zaman', 'zaman', 12 * DAY],
    ['map_stoa', 'stoa', 20 * DAY],
    ['map_bilinc', 'bilinc', 4 * DAY],
    ['map_dil', 'dil', 9 * DAY],
    ['map_orman', 'orman', 2 * DAY],
    ['map_muzik', 'muzik', 6 * DAY],
  ]
  for (const [mapId, key, age] of radialMaps) {
    const set = branchSets[key]
    addGraph(mapId, buildRadialGraph(set.main, set.branches, ago(age), mapId), ago(age))
  }

  const map = (m: Omit<KnowledgeMap, 'nodeCount' | 'edgeCount'>): KnowledgeMap => ({ ...m, ...(counts.get(m.id) ?? { nodeCount: 0, edgeCount: 0 }) })

  const maps: KnowledgeMap[] = [
    map({ id: 'map_zihin', ownerId: DEMO_USER_ID, title: 'Zihnin Kısayolları', description: 'Bilişsel önyargılardan davranışsal ekonomiye: kararlarımızı görünmeden yöneten kestirmeler.', category: 'Psikoloji', visibility: 'private', cover: { type: 'image', src: '/images/map-cover-zihnin-kisayollari.jpg' }, likes: 0, createdAt: ago(46 * DAY), updatedAt: ago(2 * HOUR) }),
    map({ id: 'map_kozmos', ownerId: DEMO_USER_ID, title: 'Kozmosun Dili', description: 'Işık, kütleçekim ve zamanın evreni nasıl anlattığına dair bir gökyüzü.', category: 'Bilim', visibility: 'private', cover: { type: 'image', src: '/images/map-cover-kozmosun-dili.jpg' }, likes: 0, createdAt: ago(80 * DAY), updatedAt: ago(DAY) }),
    map({ id: 'map_bizans', ownerId: DEMO_USER_ID, title: 'Bizans Işıkları', description: 'Mozaikler, ikonlar ve ışığın kutsal mimarisi.', category: 'Tarih', visibility: 'private', cover: { type: 'image', src: '/images/map-cover-bizans-isiklari.jpg' }, likes: 0, createdAt: ago(60 * DAY), updatedAt: ago(3 * DAY) }),
    map({ id: 'map_mantar', ownerId: DEMO_USER_ID, title: 'Mantar Ağları', description: 'Ağaçlar arasındaki yeraltı iletişim ağı ve ormanın gizli ekonomisi.', category: 'Doğa', visibility: 'public', cover: { type: 'image', src: '/images/map-cover-mantar-aglari.jpg' }, likes: 128, createdAt: ago(90 * DAY), updatedAt: ago(7 * DAY) }),
    map({ id: 'map_zaman', ownerId: DEMO_USER_ID, title: 'Zamanın Oku', description: 'Entropiden belleğe: zaman neden yalnızca ileri akıyor?', category: 'Bilim', visibility: 'public', cover: { type: 'image', src: '/images/map-cover-zamanin-oku.jpg' }, likes: 94, createdAt: ago(110 * DAY), updatedAt: ago(12 * DAY) }),
    map({ id: 'map_stoa', ownerId: DEMO_USER_ID, title: 'Stoacılığın Haritası', description: 'Kontrol edebildiklerimiz ve edemediklerimiz üzerine bir taslak.', category: 'Felsefe', visibility: 'draft', cover: { type: 'image', src: '/images/map-cover-stoaciligin-haritasi.jpg' }, likes: 0, createdAt: ago(25 * DAY), updatedAt: ago(20 * DAY) }),
    map({ id: 'map_bilinc', ownerId: 'u_elif', title: 'Bilincin Kıyıları', description: 'Öznel deneyimin sınırlarında, uykudan benliğe bir yolculuk.', category: 'Felsefe', visibility: 'public', cover: { type: 'image', src: '/images/map-cover-bilincin-kiyilari.jpg' }, likes: 342, createdAt: ago(70 * DAY), updatedAt: ago(4 * DAY) }),
    map({ id: 'map_dil', ownerId: 'u_deniz', title: 'Dilin Doğuşu', description: 'İnsan konuşmaya nasıl başladı? Biyoloji, dilbilim ve bilgi kuramı bir arada.', category: 'Dil', visibility: 'public', cover: { type: 'image', src: '/images/map-cover-dilin-dogusu.jpg' }, likes: 211, createdAt: ago(130 * DAY), updatedAt: ago(9 * DAY) }),
    map({ id: 'map_orman', ownerId: 'u_kerem', title: 'Ormanların Gizli Ağı', description: 'Köklerden kimyasal sinyallere, ormanın bir organizma gibi davranışı.', category: 'Doğa', visibility: 'public', cover: { type: 'constellation', seed: 41 }, likes: 176, createdAt: ago(40 * DAY), updatedAt: ago(2 * DAY) }),
    map({ id: 'map_muzik', ownerId: 'u_selin', title: 'Müziğin Matematiği', description: 'Frekans oranları, ritim örüntüleri ve neden bazı seslerin bize hüzünlü geldiği.', category: 'Sanat', visibility: 'public', cover: { type: 'constellation', seed: 77 }, likes: 158, createdAt: ago(55 * DAY), updatedAt: ago(6 * DAY) }),
  ]

  const topic = (t: Omit<Topic, 'ownerId'>): Topic => ({ ...t, ownerId: DEMO_USER_ID })
  const topics: Topic[] = [
    topic({ id: 'tp_karar', title: 'Karar Verme', description: 'Belirsizlik altında seçeneklerin nasıl tartıldığı.', category: 'Psikoloji', kind: 'sub', relatedIds: ['tp_kayip', 'tp_prospekt', 'tp_irade'], favorite: false, createdAt: ago(40 * DAY), updatedAt: ago(DAY) }),
    topic({ id: 'tp_kayip', title: 'Kayıp Kaçınma', description: 'Kayıpların eşdeğer kazançlardan daha güçlü hissedilmesi.', category: 'Psikoloji', kind: 'concept', relatedIds: ['tp_karar', 'tp_prospekt'], favorite: false, createdAt: ago(38 * DAY), updatedAt: ago(2 * DAY) }),
    topic({ id: 'tp_entropi', title: 'Entropi', description: 'Düzensizliğin ölçüsü ve zamanın yönü.', category: 'Bilim', kind: 'sub', relatedIds: ['tp_bilgi'], favorite: false, createdAt: ago(70 * DAY), updatedAt: ago(5 * DAY) }),
    topic({ id: 'tp_prospekt', title: 'Prospekt Teorisi', description: 'Riskli kararların kazanç/kayıp çerçevesinde değerlendirilmesi.', category: 'Psikoloji', kind: 'concept', relatedIds: ['tp_karar', 'tp_kayip'], favorite: false, createdAt: ago(35 * DAY), updatedAt: ago(6 * DAY) }),
    topic({ id: 'tp_irade', title: 'Özgür irade bir yanılsama mı?', description: 'Kararlarımız farkındalıktan önce mi başlıyor?', category: 'Felsefe', kind: 'question', relatedIds: ['tp_karar', 'tp_bilinc'], favorite: false, createdAt: ago(20 * DAY), updatedAt: ago(DAY) }),
    topic({ id: 'tp_bilinc', title: 'Bilinç', description: 'Öznel deneyimin kaynağı.', category: 'Felsefe', kind: 'main', relatedIds: ['tp_irade'], favorite: true, createdAt: ago(100 * DAY), updatedAt: ago(15 * DAY) }),
    topic({ id: 'tp_kuantum', title: 'Kuantum Dolanıklık', description: 'Uzaktaki parçacıkların ortak bir durumu paylaşması.', category: 'Bilim', kind: 'concept', relatedIds: [], favorite: true, createdAt: ago(90 * DAY), updatedAt: ago(30 * DAY) }),
    topic({ id: 'tp_bizans', title: 'Bizans Sanatı', description: 'Altın zeminler ve ışığın teolojisi.', category: 'Tarih', kind: 'main', relatedIds: [], favorite: true, createdAt: ago(60 * DAY), updatedAt: ago(3 * DAY) }),
    topic({ id: 'tp_ag', title: 'Ağ Bilimi', description: 'Merkez düğümler, küçük dünya ağları ve yayılma.', category: 'Teknoloji', kind: 'sub', relatedIds: ['tp_bilgi'], favorite: true, createdAt: ago(85 * DAY), updatedAt: ago(7 * DAY) }),
    topic({ id: 'tp_stoa', title: 'Stoacılık', description: 'Kontrol ikiliği ve erdem etiği.', category: 'Felsefe', kind: 'main', relatedIds: ['tp_irade'], favorite: true, createdAt: ago(25 * DAY), updatedAt: ago(20 * DAY) }),
    topic({ id: 'tp_dil', title: 'Dil Edinimi', description: 'Çocukların dili nasıl “çözdüğü”.', category: 'Dil', kind: 'sub', relatedIds: [], favorite: true, createdAt: ago(45 * DAY), updatedAt: ago(9 * DAY) }),
    topic({ id: 'tp_bilgi', title: 'Bilgi Kuramı', description: 'Bilginin ölçülebilir hâli.', category: 'Teknoloji', kind: 'sub', relatedIds: ['tp_entropi', 'tp_ag'], favorite: false, createdAt: ago(12 * DAY), updatedAt: ago(12 * DAY) }),
  ]

  const journeys: Journey[] = [
    { id: 'jr_onyargi', ownerId: DEMO_USER_ID, title: 'Bir önyargıdan insan davranışına', stops: ['psikoloji', 'bilissel-onyargilar', 'karar-verme', 'davranissal-ekonomi', 'insan-davranisi'], position: 2, createdAt: ago(10 * DAY), updatedAt: ago(DAY) },
  ]

  const ev = (e: Omit<DiscoveryEvent, 'userId'>): DiscoveryEvent => ({ ...e, userId: DEMO_USER_ID })
  const events: DiscoveryEvent[] = [
    ev({ id: 'ev1', kind: 'connection', title: 'Seçim Paradoksu → Sezgisel Kestirimler', detail: 'bağlandı', mapId: 'map_zihin', mapTitle: 'Zihnin Kısayolları', topicSlug: 'secim-paradoksu', createdAt: ago(2 * HOUR) }),
    ev({ id: 'ev2', kind: 'question', title: 'Özgür irade bir yanılsama mı?', detail: 'yeni soru', mapId: 'map_zihin', mapTitle: 'Zihnin Kısayolları', topicSlug: 'ozgur-irade', createdAt: ago(DAY) }),
    ev({ id: 'ev3', kind: 'added', title: 'Zamanın Oku', detail: 'haritana eklendi', mapId: 'map_kozmos', mapTitle: 'Kozmosun Dili', topicSlug: 'zamanin-oku', createdAt: ago(2 * DAY) }),
    ev({ id: 'ev4', kind: 'source', title: 'Thaler & Sunstein, Nudge (2008)', detail: 'kaynak eklendi', mapId: 'map_zihin', mapTitle: 'Zihnin Kısayolları', topicSlug: 'nudge-2008', createdAt: ago(3 * DAY) }),
    ev({ id: 'ev5', kind: 'visited', title: 'Karar Verme', detail: 'keşif yolculuğunda', mapId: null, mapTitle: null, topicSlug: 'karar-verme', createdAt: ago(DAY + 3 * HOUR) }),
    ev({ id: 'ev6', kind: 'visited', title: 'Kayıp Kaçınma', detail: 'gezildi', mapId: null, mapTitle: null, topicSlug: 'kayip-kacinma', createdAt: ago(2 * DAY + HOUR) }),
    ev({ id: 'ev7', kind: 'visited', title: 'Entropi', detail: 'gezildi', mapId: null, mapTitle: null, topicSlug: 'entropi', createdAt: ago(4 * DAY) }),
    ev({ id: 'ev8', kind: 'visited', title: 'Prospekt Teorisi', detail: 'gezildi', mapId: null, mapTitle: null, topicSlug: 'prospekt-teorisi', createdAt: ago(5 * DAY) }),
    ev({ id: 'ev9', kind: 'visited', title: 'Rüyalar neden unutulur?', detail: 'gezildi', mapId: null, mapTitle: null, topicSlug: 'ruyalar', createdAt: ago(6 * DAY) }),
    ev({ id: 'ev10', kind: 'visited', title: 'Simbiyoz', detail: 'gezildi', mapId: null, mapTitle: null, topicSlug: 'simbiyoz', createdAt: ago(8 * DAY) }),
  ]

  let s = 17
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let d = 9; d < 105; d++) {
    const n = Math.floor(rnd() * 4.2)
    for (let i = 0; i < n; i++) {
      const kind = rnd() > 0.8 ? 'question' : rnd() > 0.5 ? 'connection' : 'added'
      events.push(ev({ id: `ev-h${d}-${i}`, kind, title: kind === 'question' ? 'Yeni soru' : kind === 'connection' ? 'Yeni bağlantı' : 'Yeni düğüm', detail: 'etkinlik', mapId: 'map_zihin', mapTitle: 'Zihnin Kısayolları', topicSlug: null, createdAt: ago(d * DAY + i * HOUR) }))
    }
  }

  return { users, maps, graphs, topics, journeys, events }
}
