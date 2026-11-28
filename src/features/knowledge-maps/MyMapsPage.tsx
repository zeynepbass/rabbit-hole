import { ArrowDownUp, LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { Skeleton } from '@/components/atoms/Chip'
import { Input } from '@/components/atoms/Input'
import { EmptyState, ErrorState } from '@/components/molecules/StateViews'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { sortMaps, type MapSort } from '@/services/maps.service'
import type { Visibility } from '@/types/domain'
import { useMyMaps } from './api'
import { MapCard } from './components/MapCard'
import { useMapActions } from './useMapActions'

type Tab = 'all' | Visibility
const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'public', label: 'Herkese açık' },
  { value: 'private', label: 'Özel' },
  { value: 'draft', label: 'Taslak' },
]
const SORTS: { value: MapSort; label: string }[] = [
  { value: 'updated', label: 'Son güncellenen' },
  { value: 'created', label: 'Yeni oluşturulan' },
  { value: 'title', label: 'Başlık (A–Z)' },
  { value: 'nodes', label: 'Düğüm sayısı' },
]

export function MyMapsPage() {
  const [params, setParams] = useSearchParams()
  const { data: maps, isPending, isError, error, refetch } = useMyMaps()
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<MapSort>('updated')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const { dialogs, actions, openCreate } = useMapActions({
    onCreateClose: () =>
      setParams(
        (p) => {
          p.delete('new')
          return p
        },
        { replace: true },
      ),
  })

  const wantsNew = params.get('new') === '1'
  useEffect(() => {
    if (wantsNew) openCreate()
  }, [wantsNew, openCreate])

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: 0, public: 0, private: 0, draft: 0 }
    for (const m of maps ?? []) {
      c.all++
      c[m.visibility]++
    }
    return c
  }, [maps])

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    const rows = (maps ?? []).filter((m) => (tab === 'all' || m.visibility === tab) && (!q || `${m.title} ${m.description} ${m.category}`.toLocaleLowerCase('tr').includes(q)))
    return sortMaps(rows, sort)
  }, [maps, tab, query, sort])

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Kütüphane</p>
          <h1 className="h1 mt-2">Haritalarım</h1>
          <p className="mt-2 text-t2">Bilgi evrenini oluşturan tüm haritalar, tek bir yerde.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus /> Yeni harita
        </Button>
      </header>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="mt-8">
        <TabsList aria-label="Görünürlüğe göre filtrele">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
              <span className="font-mono text-xs text-t3">{counts[t.value]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="min-w-[220px] flex-1 sm:max-w-sm">
          <Input type="search" icon={<Search />} placeholder="Haritalarda ara…" aria-label="Haritalarda ara" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" className="h-11">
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
        <div className="ml-auto flex rounded-r2 border border-b1 bg-deep p-1" role="group" aria-label="Görünüm">
          {(['grid', 'list'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={layout === l}
              aria-label={l === 'grid' ? 'Izgara görünümü' : 'Liste görünümü'}
              onClick={() => setLayout(l)}
              className={cn('grid size-9 place-items-center rounded-lg text-t3 hover:text-t1', layout === l && 'bg-s3 text-t1')}
            >
              {l === 'grid' ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      <section aria-live="polite" aria-busy={isPending} aria-labelledby="maps-list-h" className="mt-6">
        <h2 id="maps-list-h" className="sr-only">
          Harita listesi
        </h2>
        {isPending ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-72 rounded-r3" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : maps.length === 0 ? (
          <EmptyState
            illustration="first-node"
            title="Henüz bir haritan yok"
            description="İlk merakını bir harita olarak başlat. Ör. “Neden rüya görürüz?”"
            action={
              <Button variant="primary" onClick={openCreate}>
                <Plus /> İlk haritanı oluştur
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState title="Eşleşen harita yok" description="Farklı bir arama ya da filtre dene." action={<Button onClick={() => { setQuery(''); setTab('all') }}>Filtreleri temizle</Button>} />
        ) : layout === 'grid' ? (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visible.map((m) => (
              <li key={m.id}>
                <MapCard map={m} {...actions} />
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={openCreate}
                className="flex size-full min-h-64 flex-col items-center justify-center gap-3 rounded-r3 border border-dashed border-b2 text-t2 transition-colors hover:border-cyan hover:text-cyan"
              >
                <span className="grid size-12 place-items-center rounded-full border border-current">
                  <Plus className="size-5" aria-hidden="true" />
                </span>
                <span className="font-semibold">Yeni harita</span>
                <span className="text-xs text-t3">Tek bir merakla başla</span>
              </button>
            </li>
          </ul>
        ) : (
          <ul className="flex flex-col gap-2">
            {visible.map((m) => (
              <li key={m.id}>
                <MapCard map={m} layout="list" {...actions} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {dialogs}
    </div>
  )
}
