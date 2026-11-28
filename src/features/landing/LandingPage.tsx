import { ArrowRight, BookOpen, CircleHelp, Compass, Link2, Map as MapIcon, Route, Share2 } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/atoms/button-variants'
import { Logo } from '@/components/atoms/Logo'
import { NodeShape } from '@/components/atoms/NodeShape'
import { CATALOG_BY_SLUG, FEATURED_JOURNEYS } from '@/data/catalog'
import { useCurrentUser } from '@/features/auth/api'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { NODE_KINDS } from '@/types/graph'

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 19c-4 1.3-4-2-5.6-2.5M14.6 21v-3.2c0-1 .1-1.4-.5-2 2.6-.3 5.4-1.3 5.4-5.8a4.5 4.5 0 00-1.2-3.1 4.2 4.2 0 00-.1-3.1s-1-.3-3.2 1.2a11 11 0 00-5.8 0C7 3.5 6 3.8 6 3.8a4.2 4.2 0 00-.1 3.1A4.5 4.5 0 004.7 10c0 4.5 2.8 5.5 5.4 5.8-.6.6-.6 1.2-.5 2V21" />
    </svg>
  )
}

const NAV = [
  { href: '#yolculuk', label: 'Keşif yolu' },
  { href: '#nasil', label: 'Nasıl çalışır' },
  { href: '#ozellikler', label: 'Özellikler' },
  { href: '#evrenler', label: 'Evrenler' },
]

const STEPS = [
  { n: '01', title: 'Bir merakla başla', text: 'Aklındaki bir kelime, bir soru ya da bir kitap yeter. Onu haritanın merkezine yerleştir; RABBIT HOLE ilk kıvılcımı senin için büyütür.', img: '/illustrations/how-it-works-01-spark.svg', alt: 'Merkezde parlayan tek bir düğüm ve yanında “Neden rüya görürüz?” sorusu' },
  { n: '02', title: 'Bağla ve genişlet', text: 'Alt konular, kavramlar, sorular ve kaynaklar ekle. Her bağlantının bir anlamı var: içerir, yol açar, ilişkili, sorgular.', img: '/illustrations/how-it-works-02-connect.svg', alt: 'Ana konudan dallanan alt konular ve kavramlar' },
  { n: '03', title: 'Evrenini paylaş', text: 'Haritanı yayınla, keşif yolculuğunu adım adım anlatan bir hikâyeye dönüştür ve başkalarının merakına kıvılcım ol.', img: '/illustrations/how-it-works-03-share.svg', alt: 'Bir keşif yolu ve “Yayında” etiketi' },
]

const FEATURES = [
  { icon: MapIcon, title: 'Sonsuz tuval', text: 'Yakınlaştır, kaydır, odaklan. Yüzlerce düğüm bile okunaklı kalır.' },
  { icon: Route, title: 'Keşif yolculukları', text: 'Haritanı adım adım anlatılan bir hikâyeye dönüştür.' },
  { icon: Link2, title: 'Anlamlı bağlantılar', text: 'İçerir, yol açar, ilişkili, sorgular, kaynaklanır.' },
  { icon: CircleHelp, title: 'Sorular da düğümdür', text: 'Cevabını bilmediklerin haritanın en canlı noktalarıdır.' },
  { icon: BookOpen, title: 'Kaynak arşivi', text: 'Kitap, makale ve bağlantıları konularının yanında sakla.' },
  { icon: Share2, title: 'Paylaş ve keşfet', text: 'Evrenini yayınla, başkalarının haritalarında kaybol.' },
]

const UNIVERSES = [
  { title: 'Kozmosun Dili', meta: 'Bilim', img: '/images/map-cover-kozmosun-dili.jpg', big: true },
  { title: 'Ormanların Gizli Ağı', meta: 'Doğa', img: '/images/map-cover-mantar-aglari.jpg' },
  { title: 'Bilincin Kıyıları', meta: 'Felsefe', img: '/images/map-cover-bilincin-kiyilari.jpg' },
]

export function LandingPage() {
  const { data: user } = useCurrentUser()
  const cta = user ? '/app' : '/register'
  const journey = FEATURED_JOURNEYS[0]
  const stops = journey.stops.map((s) => CATALOG_BY_SLUG.get(s)).filter((t) => t !== undefined)

  return (
    <div className="min-h-dvh overflow-x-clip">
      <a href="#main" className="sr-only z-50 rounded-lg bg-cyan px-4 py-2 font-semibold text-on-cyan focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        İçeriğe geç
      </a>
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-18 max-w-[1200px] items-center gap-6 px-5">
          <Link to="/" aria-label="RABBIT HOLE ana sayfa" className="rounded-lg">
            <Logo className="[&>span]:max-sm:sr-only" />
          </Link>
          <nav aria-label="Sayfa bölümleri" className="hidden lg:block">
            <ul className="flex gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="rounded-lg px-3 py-2 text-sm font-medium text-t2 hover:text-t1">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? null : (
              <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Giriş yap
              </Link>
            )}
            <Link to={cta} className={buttonVariants({ variant: 'warm', size: 'sm' })}>
              {user ? 'Uygulamaya git' : 'Keşfetmeye Başla'} <ArrowRight />
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section aria-labelledby="hero" className="relative isolate min-h-[min(100dvh,920px)] overflow-hidden pt-28">
          <img src="/images/bg-nebula-indigo.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-50" />
          <img src="/illustrations/knowledge-universe-psikoloji.svg" alt="Psikoloji merkezli bir bilgi evreni: bilişsel önyargılar, karar verme, bellek ve duygular gibi bağlantılı konular" className="absolute top-12 right-[-22%] -z-10 w-[130%] max-w-none opacity-80 sm:right-[-12%] sm:w-[95%] lg:right-[-6%] lg:w-[72%]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(6,7,13,.92)_0%,rgba(6,7,13,.6)_45%,transparent_75%)]" aria-hidden="true" />
          <div className="mx-auto max-w-[1200px] px-5">
            <p className="eyebrow mt-10 flex items-center gap-3">
              <span className="h-px w-8 bg-ember" aria-hidden="true" /> Bir merak, sonsuz bağlantı
            </p>
            <h1 id="hero" className="display mt-6 max-w-[640px]" lang="en">
              Your curiosity has <em className="text-ember">no boundaries.</em>
            </h1>
            <p className="mt-6 max-w-[520px] text-lg leading-relaxed text-t2">
              RABBIT HOLE, merak ettiğin bir konudan başlayarak yeni fikirleri, kavramları ve bilgileri keşfetmeni sağlayan interaktif bir bilgi haritalama platformu. Keşfettiklerini birbirine bağla, kendi bilgi evrenini kur ve yolculuğunu paylaş.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={cta} className={buttonVariants({ variant: 'warm', size: 'lg' })}>
                Keşfetmeye Başla <ArrowRight />
              </Link>
              <a href="#yolculuk" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
                <Compass /> Bir yolculuğu izle
              </a>
            </div>
            <dl className="mt-14 flex flex-wrap gap-10">
              {[
                ['6', 'düğüm türü'],
                ['5', 'anlamlı bağlantı türü'],
                ['∞', 'olası keşif yolu'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-[34px] leading-none">{v}</dd>
                  <dd className="mt-1.5 text-sm text-t3" aria-hidden="true">
                    {l}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="yolculuk" aria-labelledby="journey-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24">
          <p className="eyebrow">01 — Örnek keşif yolculukları</p>
          <div className="mt-4 grid grid-cols-1 items-end gap-6 lg:grid-cols-2">
            <h2 id="journey-h" className="h1">
              Bir soru, bir başkasına <em className="text-cyan">kapı aralar.</em>
            </h2>
            <p className="max-w-md text-t2 lg:justify-self-end">Her yolculuk tek bir merakla başlar. RABBIT HOLE, fikirlerin birbirine nasıl yol açtığını adım adım görünür kılar.</p>
          </div>
          <ol className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5" aria-label={journey.title}>
            {stops.map((t, i) => (
              <li key={t.slug} className="relative">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full border border-b2 bg-s1">
                    <NodeShape kind={t.kind} size={26} />
                  </span>
                  {i < stops.length - 1 ? <span aria-hidden="true" className="hidden h-px flex-1 bg-[linear-gradient(90deg,var(--color-cyan),transparent)] lg:block" /> : null}
                </div>
                <p className="mt-4 font-mono text-xs text-t3">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 font-serif text-xl">{t.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-t2">{t.summary}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-14 divide-y divide-b1 border-y border-b1">
            {FEATURED_JOURNEYS.slice(1).map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-sm">
                <span className="w-56 font-semibold">{j.title}</span>
                <span className="flex-1 text-t2">{j.stops.map((s) => CATALOG_BY_SLUG.get(s)?.title).join(' → ')}</span>
                <span className="font-mono text-xs text-t3">
                  {j.stops.length} durak · {j.author}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="nasil" aria-labelledby="how-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24">
          <p className="eyebrow">02 — Nasıl çalışır</p>
          <h2 id="how-h" className="h1 mt-4">
            Üç adımda kendi evrenin.
          </h2>
          <ol className="mt-12 flex flex-col gap-6">
            {STEPS.map((s) => (
              <li key={s.n} className="grid grid-cols-1 items-center gap-6 border-t border-b1 pt-6 md:grid-cols-[120px_1fr_420px]">
                <span className="font-serif text-[64px] leading-none text-transparent [-webkit-text-stroke:1px_var(--color-b3)]" aria-hidden="true">
                  {s.n}
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 max-w-md text-t2">{s.text}</p>
                </div>
                <img src={s.img} alt={s.alt} loading="lazy" className="w-full rounded-r3 border border-b1 bg-s1" />
              </li>
            ))}
          </ol>
        </section>

        <section id="ozellikler" aria-labelledby="features-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24">
          <p className="eyebrow">03 — Özellikler</p>
          <h2 id="features-h" className="h1 mt-4">
            Düşünmek için bir tuval.
          </h2>
          <div className="mt-10 overflow-hidden rounded-r4 border border-b1 bg-s1 p-4">
            <img src="/illustrations/large-graph-clusters.svg" alt="Kümelenmiş büyük bir bilgi grafı: yüzlerce düğüm konu kümeleri halinde gruplanmış" loading="lazy" className="w-full rounded-r3" />
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-r3 border border-b1 bg-b1 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 bg-void p-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-b1 bg-s1 text-cyan">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-t2">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <h3 className="eyebrow mb-4">Altı düğüm türü</h3>
              <ul className="grid grid-cols-2 gap-3">
                {NODE_KINDS.map((k) => (
                  <li key={k} className="flex items-center gap-3 text-sm">
                    <NodeShape kind={k} size={22} /> {NODE_KIND_META[k].label}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow mb-4">Anlamlı bağlantılar</h3>
              <ul className="grid grid-cols-2 gap-3">
                {Object.values(EDGE_KIND_META).map((m) => (
                  <li key={m.label} className="flex items-center gap-3 text-sm">
                    <svg width="32" height="8" aria-hidden="true">
                      <path d="M1 4H31" stroke={m.color} strokeWidth="1.6" strokeDasharray={m.dash} strokeLinecap="round" />
                    </svg>
                    {m.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="evrenler" aria-labelledby="univ-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24">
          <p className="eyebrow">04 — Örnek bilgi evrenleri</p>
          <h2 id="univ-h" className="h1 mt-4">
            Başkalarının evrenlerinde kaybol.
          </h2>
          <ul className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:grid-rows-2">
            {UNIVERSES.map((u) => (
              <li key={u.title} className={`relative overflow-hidden rounded-r4 border border-b1 ${u.big ? 'min-h-80 lg:row-span-2' : 'min-h-56'}`}>
                <img src={u.img} alt={`${u.title} haritasının takımyıldız kapağı`} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(6,7,13,.9),transparent_60%)]" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-mono text-xs text-t2">{u.meta}</p>
                  <h3 className={`mt-1 font-serif ${u.big ? 'text-[34px]' : 'text-2xl'}`}>{u.title}</h3>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cta-h" className="relative isolate overflow-hidden border-y border-b1 py-28 text-center">
          <img src="/images/bg-nebula-ember.jpg" alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-40" />
          <p className="eyebrow">Tavşan deliği derindir</p>
          <h2 id="cta-h" className="display mx-auto mt-5 max-w-3xl px-5">
            Merakın seni nereye <em className="text-ember">götürecek?</em>
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to={cta} className={buttonVariants({ variant: 'warm', size: 'lg' })}>
              Keşfetmeye Başla <ArrowRight />
            </Link>
            <span className="text-sm text-t3">Ücretsiz · kredi kartı gerekmez</span>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1200px] px-5 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-t2">Follow your curiosity. Discover your universe. Merakını izle, bilgi evrenini keşfet.</p>
          </div>
          <nav aria-label="Ürün">
            <h2 className="eyebrow mb-4">Ürün</h2>
            <ul className="flex flex-col gap-2 text-sm text-t2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="hover:text-t1">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Hesap">
            <h2 className="eyebrow mb-4">Hesap</h2>
            <ul className="flex flex-col gap-2 text-sm text-t2">
              <li>
                <Link to="/login" className="hover:text-t1">
                  Giriş yap
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-t1">
                  Kayıt ol
                </Link>
              </li>
              <li>
                <a href="https://github.com/zeynepbass/rabbit-hole" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-t1">
                  <GithubIcon /> Kaynak kod
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-12 border-t border-b1 pt-6 text-xs text-t3">© 2026 RABBIT HOLE · Prototip: veriler yalnızca tarayıcında saklanır.</p>
      </footer>
    </div>
  )
}
