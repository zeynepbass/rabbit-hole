import { ArrowDownUp, ArrowRight, Heart, Play, Search } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Skeleton } from '@/components/atoms/Chip'
import { Input } from '@/components/atoms/Input'
import { NodeShape } from '@/components/atoms/NodeShape'
import { EmptyState, ErrorState } from '@/components/molecules/StateViews'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { CATALOG, CATALOG_BY_SLUG, FEATURED_JOURNEYS } from '@/data/catalog'
import { useStartJourney } from '@/features/discovery/api'
import { usePublicMaps } from '@/features/knowledge-maps/api'
import { MapCover } from '@/features/knowledge-maps/components/MapCover'
import { getErrorMessage } from '@/lib/errors'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { MapSort } from '@/services/maps.service'
import { MAP_CATEGORIES, type KnowledgeMap, type MapCategory, type User } from '@/types/domain'
import { useCreators } from './api'

const SORTS: { value: MapSort; label: string }[] = [
  { value: 'popular', label: 'En popüler' },
  { value: 'updated', label: 'Son güncellenen' },
  { value: 'created', label: 'Yeni yayınlanan' },
  { value: 'nodes', label: 'En kapsamlı' },
  { value: 'title', label: 'Başlık (A–Z)' },
]

function PublicMapCard({ map, owner }: { map: KnowledgeMap; owner?: User }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-r3 border border-b1 bg-s1 transition-colors hover:border-b3">
      <div className="aspect-[1.8] overflow-hidden">
        <MapCover cover={map.cover} title={map.title} className="transition-transform duration-500 ease-rh group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="eyebrow">{map.category}</p>
        <h3 className="mt-1.5 text-[17px] font-semibold">
          <Link to={`/app/maps/${map.id}`} className="after:absolute after:inset-0">
            {map.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-t2">{map.description}</p>
        <div className="mt-auto flex items-center gap-2 pt-4 text-[13px] text-t3">
          {owner ? <Avatar name={owner.name} src={owner.avatarUrl} size={22} /> : null}
          <span className="truncate text-t2">{owner?.name ?? 'Bilinmeyen'}</span>
          <span className="ml-auto flex items-center gap-1 font-mono text-xs">
            <Heart className="size-3.5" aria-hidden="true" /> {formatNumber(map.likes)}
          </span>
          <span className="font-mono text-xs">{map.nodeCount} düğüm</span>
        </div>
      </div>
    </article>
  )
}

export function ExplorePage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const deferred = useDeferredValue(query)
  const category = (params.get('kategori') as MapCategory | null) ?? 'all'
  const [sort, setSort] = useState<MapSort>('popular')
  const maps = usePublicMaps({ search: deferred, category, sort })
  const all = usePublicMaps({ sort: 'popular' })
  const { data: creators } = useCreators()
  const start = useStartJourney()

  const owners = useMemo(() => new Map((creators ?? []).map((u) => [u.id, u])), [creators])
  const featured = all.data?.[0]
  const trending = useMemo(() => {
    const q = deferred.trim().toLocaleLowerCase('tr')
    return CATALOG.filter((t) => (category === 'all' || t.category === category) && (!q || t.title.toLocaleLowerCase('tr').includes(q)) && t.kind !== 'reference')
      .sort((a, b) => b.mapCount - a.mapCount)
      .slice(0, 8)
  }, [category, deferred])
  const topCreators = useMemo(() => {
    const counts = new Map<string, { maps: number; likes: number }>()
    for (const m of all.data ?? []) {
      const c = counts.get(m.ownerId) ?? { maps: 0, likes: 0 }
      counts.set(m.ownerId, { maps: c.maps + 1, likes: c.likes + m.likes })
    }
    return [...counts.entries()].sort((a, b) => b[1].likes - a[1].likes).slice(0, 4).map(([id, c]) => ({ user: owners.get(id), ...c }))
  }, [all.data, owners])

  const setCategory = (c: MapCategory | 'all') =>
    setParams(
      (p) => {
        if (c === 'all') p.delete('kategori')
        else p.set('kategori', c)
        return p
      },
      { replace: true },
    )

  const filtering = deferred.trim() !== '' || category !== 'all'

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">Keşfet</p>
        <h1 className="h1 mt-2">
          Başkalarının evrenlerinde <em className="text-cyan">kaybol.</em>
        </h1>
        <p className="mt-3 text-t2">Topluluğun yayınladığı bilgi haritaları, öne çıkan konular ve örnek keşif yolculukları.</p>
      </header>

      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <div className="min-w-[240px] flex-1 md:max-w-xl">
            <Input type="search" icon={<Search />} placeholder="Harita ya da konu ara…" aria-label="Keşfette ara" value={query} onChange={(e) => setQuery(e.target.value)} className="h-12" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="h-12">
                <ArrowDownUp /> {SORTS.find((s) => s.value === sort)?.label}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Sırala</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as MapSort)}>
                {SORTS.map((s) => (
                  <DropdownMenuRadioItem key={s.value} value={s.value}>
                    {s.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div role="group" aria-label="Kategori" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-thin">
          {(['all', ...MAP_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn('h-9 shrink-0 rounded-full border border-b1 bg-s2 px-4 text-sm font-medium text-t2 hover:text-t1', category === c && 'border-cyan/30 bg-cyan/12 text-cyan')}
            >
              {c === 'all' ? 'Tümü' : c}
            </button>
          ))}
        </div>
      </div>

      {!filtering && featured ? (
        <section aria-labelledby="week" className="relative mt-10 overflow-hidden rounded-r4 border border-b1">
          <div className="aspect-[2.6] min-h-72 w-full">
            <MapCover cover={featured.cover} title={featured.title} />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,7,13,.95)_0%,rgba(6,7,13,.7)_45%,transparent_80%)]" aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 flex max-w-xl flex-col justify-end p-6 sm:p-10">
            <p className="eyebrow text-ember">Haftanın evreni</p>
            <h2 id="week" className="h1 mt-3">
              {featured.title}
            </h2>
            <p className="mt-3 line-clamp-3 text-t2">{featured.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link to={`/app/maps/${featured.id}`} className="inline-flex h-12 items-center gap-2 rounded-xl bg-ember px-5 font-semibold text-on-ember shadow-glow-e">
                Evrene gir <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <span className="flex items-center gap-2 text-sm text-t2">
                {owners.get(featured.ownerId) ? <Avatar name={owners.get(featured.ownerId)?.name ?? ''} src={owners.get(featured.ownerId)?.avatarUrl} size={26} /> : null}
                {owners.get(featured.ownerId)?.name} · {featured.nodeCount} düğüm
              </span>
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="maps-heading" className="mt-12">
        <h2 id="maps-heading" className="h2">
          {filtering ? 'Sonuçlar' : 'Popüler haritalar'}
        </h2>
        <div className="mt-5" aria-live="polite" aria-busy={maps.isPending}>
          {maps.isPending ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-72 rounded-r3" />
              ))}
            </div>
          ) : maps.isError ? (
            <ErrorState error={maps.error} onRetry={() => void maps.refetch()} />
          ) : maps.data.length === 0 ? (
            <EmptyState title="Bu aramayla eşleşen harita yok" description="Başka bir kategori dene ya da bu konuda ilk haritayı sen oluştur." action={<Button variant="primary" onClick={() => void navigate('/app/maps?new=1')}>Harita oluştur</Button>} />
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {maps.data.map((m) => (
                <li key={m.id}>
                  <PublicMapCard map={m} owner={owners.get(m.ownerId)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="mt-14 grid grid-cols-1 gap-12 xl:grid-cols-[1fr_360px]">
        <section aria-labelledby="trending">
          <h2 id="trending" className="h2">
            Öne çıkan konular
          </h2>
          {trending.length === 0 ? (
            <p className="mt-5 text-sm text-t3">Bu filtrede öne çıkan konu yok.</p>
          ) : (
            <ol className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {trending.map((t, i) => (
                <li key={t.slug} className="border-b border-b1">
                  <Link to={`/app/discover/${t.slug}`} className="group flex items-center gap-4 py-4">
                    <span className="w-6 font-mono text-sm text-t3">{String(i + 1).padStart(2, '0')}</span>
                    <NodeShape kind={t.kind} size={18} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold group-hover:text-cyan">{t.title}</span>
                      <span className="block text-xs text-t3">{t.category}</span>
                    </span>
                    <span className="font-mono text-xs text-t3">{formatNumber(t.mapCount)} harita</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section aria-labelledby="creators">
          <h2 id="creators" className="h2">
            Öne çıkan yaratıcılar
          </h2>
          <ul className="mt-5 flex flex-col gap-3">
            {topCreators.map(({ user, maps: count, likes }) =>
              user ? (
                <li key={user.id} className="flex items-center gap-3 rounded-r3 border border-b1 bg-s1 p-3">
                  <Avatar name={user.name} src={user.avatarUrl} size={44} />
                  <span className="min-w-0 flex-1">
                    <Link to={`/app/u/${user.username}`} className="block font-semibold hover:text-cyan">
                      {user.name}
                    </Link>
                    <span className="block text-xs text-t3">
                      @{user.username} · {count} harita · {formatNumber(likes)} beğeni
                    </span>
                  </span>
                </li>
              ) : null,
            )}
          </ul>
        </section>
      </div>

      <section aria-labelledby="sample-journeys" className="mt-14">
        <h2 id="sample-journeys" className="h2">
          Örnek keşif yolculukları
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {FEATURED_JOURNEYS.map((j) => (
            <li key={j.id} className="rounded-r3 border border-b1 bg-s1 p-5">
              <p className="eyebrow">
                {j.author} · {j.stops.length} durak · ~{j.minutes} dk
              </p>
              <h3 className="mt-2 font-serif text-xl">{j.title}</h3>
              <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
                {j.stops.map((s, i) => {
                  const t = CATALOG_BY_SLUG.get(s)
                  return (
                    <li key={s} className="flex items-center gap-2">
                      {t ? <NodeShape kind={t.kind} size={12} /> : null}
                      <span className="text-t2">{t?.title}</span>
                      {i < j.stops.length - 1 ? <ArrowRight className="size-3.5 text-cyan" aria-hidden="true" /> : null}
                    </li>
                  )
                })}
              </ol>
              <Button
                className="mt-5"
                disabled={start.isPending}
                onClick={() =>
                  start.mutate(
                    { from: j.stops[0], stops: j.stops, title: j.title },
                    { onSuccess: (r) => void navigate(`/app/journeys/${r.id}`), onError: (e) => toast.error(getErrorMessage(e)) },
                  )
                }
              >
                <Play /> Yolculuğa çık
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
