import { ArrowRight, Plus, Search, Star, Wand2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { Kbd, Skeleton } from '@/components/atoms/Chip'
import { NodeShape } from '@/components/atoms/NodeShape'
import { EmptyState, ErrorState } from '@/components/molecules/StateViews'
import { useCurrentUser } from '@/features/auth/api'
import { useDiscoveryHistory, useRecommendations } from '@/features/discovery/api'
import { AddToMapDialog } from '@/features/discovery/components/AddToMapDialog'
import { DiscoveryTimeline } from '@/features/discovery/components/DiscoveryTimeline'
import { SuggestionRow } from '@/features/discovery/components/SuggestionRow'
import { useMyMaps } from '@/features/knowledge-maps/api'
import { MapCard } from '@/features/knowledge-maps/components/MapCard'
import { useTopics } from '@/features/topics/api'
import { CATALOG_BY_SLUG } from '@/data/catalog'
import { formatNumber } from '@/lib/format'
import type { CatalogTopic } from '@/types/domain'
import { useUniverseSummary } from './api'
import { ActivityHeatmap } from './components/ActivityHeatmap'
import { QuickActions } from './components/QuickActions'
import { UniverseSky } from './components/UniverseSky'

const dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })

function greeting(hour: number) {
  if (hour < 5) return 'İyi geceler'
  if (hour < 12) return 'Günaydın'
  if (hour < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

function SectionHeader({ title, to, linkLabel = 'Tümünü gör', id }: { title: string; to?: string; linkLabel?: string; id: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 id={id} className="h2">
        {title}
      </h2>
      {to ? (
        <Link to={to} className="flex items-center gap-1.5 text-sm text-t2 hover:text-t1">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  )
}

export function DashboardPage() {
  const { openSearch } = useOutletContext<{ openSearch: () => void }>()
  const { data: user } = useCurrentUser()
  const maps = useMyMaps()
  const summary = useUniverseSummary()
  const history = useDiscoveryHistory()
  const recs = useRecommendations(3)
  const { data: topics } = useTopics()
  const [adding, setAdding] = useState<CatalogTopic | null>(null)
  const [now] = useState(() => new Date())

  const firstName = user?.name.split(' ')[0] ?? ''
  const meaningful = useMemo(() => (history.data ?? []).filter((e) => e.detail !== 'etkinlik'), [history.data])
  const latest = meaningful[0]
  const visited = useMemo(() => {
    const seen = new Set<string>()
    return meaningful.filter((e) => e.topicSlug && !seen.has(e.topicSlug) && seen.add(e.topicSlug)).slice(0, 6)
  }, [meaningful])
  const favorites = (topics ?? []).filter((t) => t.favorite)

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="eyebrow">{dateFmt.format(now)}</p>
          <h1 className="h1 mt-3">
            {greeting(now.getHours())}, <em className="text-ember">{firstName}.</em>
          </h1>
          <p className="mt-3 text-[16px] text-t2">
            {latest ? (
              <>
                Son olarak <strong className="text-t1">{latest.title}</strong> {latest.detail}. Bugün nereye gideceksin?
              </>
            ) : (
              'Bilgi evrenin seni bekliyor. İlk merakınla başla.'
            )}
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <button type="button" onClick={openSearch} className="flex h-12 flex-1 items-center gap-2.5 rounded-xl border border-b2 bg-deep px-4 text-sm text-t3 hover:border-b3 sm:w-80 sm:flex-none">
            <Search className="size-4" aria-hidden="true" />
            <span className="flex-1 text-left">Konu, harita ya da keşif ara…</span>
            <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
          </button>
          <Link to="/app/maps?new=1" className={buttonVariants({ variant: 'primary', size: 'lg', className: 'hidden sm:inline-flex' })}>
            <Plus /> Yeni harita
          </Link>
        </div>
      </header>

      <section aria-label="Hızlı oluştur" className="mt-8">
        <QuickActions />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_400px]">
        <section aria-labelledby="universe" className="panel relative overflow-hidden p-6">
          <div className="atmosphere pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Senin evrenin</p>
              <h2 id="universe" className="h3 mt-2">
                {summary.data ? `${summary.data.mapCount} harita, tek bir gökyüzü` : 'Evrenin yükleniyor'}
              </h2>
            </div>
            <Link to="/app/maps" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
              Evreni aç <ArrowRight />
            </Link>
          </div>
          <div className="relative mt-2">{maps.data?.length ? <UniverseSky maps={maps.data} /> : maps.isPending ? <Skeleton className="h-56" /> : null}</div>
          {summary.data ? (
            <dl className="relative mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                [summary.data.nodes, 'düğüm'],
                [summary.data.edges, 'bağlantı'],
                [summary.data.byKind.question, 'açık soru'],
                [summary.data.byKind.discovery, 'keşif'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-[34px] leading-none tabular">{formatNumber(Number(v))}</dd>
                  <dd className="mt-1.5 text-sm text-t3" aria-hidden="true">
                    {l}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </section>

        <section aria-labelledby="activity" className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 id="activity" className="eyebrow">
              Etkinlik özeti
            </h2>
            <span className="rounded-full border border-b2 px-2.5 py-1 text-xs text-t2">Son 15 hafta</span>
          </div>
          {summary.isPending ? (
            <Skeleton className="mt-6 h-64" />
          ) : summary.isError ? (
            <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
          ) : (
            <>
              <p className="mt-5 flex items-baseline gap-3">
                <span className="font-serif text-[44px] leading-none tabular">{summary.data.thisMonth.connections}</span>
                <span className="text-sm text-t2">yeni bağlantı, son 30 gün</span>
                {summary.data.connectionsTrend !== null ? (
                  <span className={`ml-auto font-mono text-sm ${summary.data.connectionsTrend >= 0 ? 'text-moss' : 'text-rose'}`}>
                    {summary.data.connectionsTrend >= 0 ? '+' : ''}
                    {summary.data.connectionsTrend}%
                  </span>
                ) : null}
              </p>
              <div className="mt-5">
                <ActivityHeatmap activity={summary.data.activity} />
              </div>
              <dl className="mt-5 flex flex-col gap-2.5 border-t border-b1 pt-4 text-sm">
                {[
                  ['bg-cyan', 'Eklenen düğüm', summary.data.thisMonth.nodes],
                  ['bg-rose', 'Sorulan soru', summary.data.thisMonth.questions],
                  ['bg-moss', 'Yapılan keşif', summary.data.thisMonth.discoveries],
                ].map(([c, l, v]) => (
                  <div key={String(l)} className="flex items-center gap-2.5">
                    <span className={`size-2 rounded-full ${c}`} aria-hidden="true" />
                    <dt className="flex-1 text-t2">{l}</dt>
                    <dd className="font-mono tabular">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="my-maps" className="mt-14">
        <SectionHeader id="my-maps" title="Haritalarım" to="/app/maps" />
        {maps.isPending ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-64 rounded-r3" />
            ))}
          </div>
        ) : maps.isError ? (
          <ErrorState error={maps.error} onRetry={() => void maps.refetch()} />
        ) : maps.data.length === 0 ? (
          <EmptyState illustration="first-node" title="İlk haritanı oluştur" description="Ör. “Neden rüya görürüz?”" action={<Link to="/app/maps?new=1" className={buttonVariants({ variant: 'primary' })}>Yeni harita</Link>} />
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {maps.data.slice(0, 4).map((m) => (
              <li key={m.id}>
                <MapCard map={m} showMeta={false} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-14 grid grid-cols-1 gap-12 xl:grid-cols-2">
        <section aria-labelledby="recent-discoveries">
          <SectionHeader id="recent-discoveries" title="Son keşifler" to="/app/journeys" linkLabel="Geçmiş" />
          {history.isPending ? <Skeleton className="h-64" /> : history.isError ? <ErrorState error={history.error} onRetry={() => void history.refetch()} /> : <DiscoveryTimeline events={meaningful.slice(0, 4)} />}
          {visited.length ? (
            <>
              <h3 className="eyebrow mt-10 mb-3">Son gezilen konular</h3>
              <ul className="flex flex-wrap gap-2">
                {visited.map((e) => {
                  const t = e.topicSlug ? CATALOG_BY_SLUG.get(e.topicSlug) : undefined
                  return (
                    <li key={e.id}>
                      <Link to={`/app/discover/${e.topicSlug}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-b1 bg-s2 px-3.5 text-sm text-t2 hover:border-b3 hover:text-t1">
                        {t ? <NodeShape kind={t.kind} size={12} /> : null} {t?.title ?? e.title}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : null}
        </section>

        <section aria-labelledby="suggested">
          <div className="mb-5 flex items-end justify-between">
            <h2 id="suggested" className="h2">
              Önerilen keşifler
            </h2>
            <span className="flex items-center gap-1.5 text-sm text-t2">
              <Wand2 className="size-4" aria-hidden="true" /> Merakına göre
            </span>
          </div>
          {recs.isPending ? (
            <Skeleton className="h-52" />
          ) : recs.isError ? (
            <ErrorState error={recs.error} onRetry={() => void recs.refetch()} />
          ) : (
            <ul className="flex flex-col gap-3">
              {recs.data.map((s) => (
                <li key={s.topic.slug}>
                  <SuggestionRow suggestion={s} onAdd={(x) => setAdding(x.topic)} />
                </li>
              ))}
            </ul>
          )}
          {favorites.length ? (
            <>
              <h3 className="eyebrow mt-10 mb-3">Favori konular</h3>
              <ul className="flex flex-wrap gap-2">
                {favorites.map((t) => (
                  <li key={t.id}>
                    <Link to={`/app/topics/${t.id}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-b1 bg-s2 px-3.5 text-sm text-t2 hover:border-b3 hover:text-t1">
                      <Star className="size-3.5 text-ember" aria-hidden="true" /> {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Button variant="ghost" className="mt-6" asChild>
              <Link to="/app/topics">Konularını favorile</Link>
            </Button>
          )}
        </section>
      </div>
      <AddToMapDialog topic={adding} onOpenChange={(o) => !o && setAdding(null)} />
    </div>
  )
}
