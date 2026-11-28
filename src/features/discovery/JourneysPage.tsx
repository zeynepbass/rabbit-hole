import { Play, Route, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Skeleton } from '@/components/atoms/Chip'
import { Select } from '@/components/atoms/Input'
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog'
import { ErrorState } from '@/components/molecules/StateViews'
import { CATALOG, CATALOG_BY_SLUG, FEATURED_JOURNEYS } from '@/data/catalog'
import { getErrorMessage } from '@/lib/errors'
import { relativeTime } from '@/lib/format'
import type { DiscoveryEventKind, Journey } from '@/types/domain'
import { useDeleteJourney, useDiscoveryHistory, useJourneys, useStartJourney } from './api'
import { DiscoveryTimeline } from './components/DiscoveryTimeline'

const chain = (stops: string[]) => stops.map((s) => CATALOG_BY_SLUG.get(s)?.title ?? s).join(' → ')

const HISTORY_FILTERS: { value: DiscoveryEventKind | 'all'; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'visited', label: 'Keşifler' },
  { value: 'added', label: 'Eklemeler' },
  { value: 'connection', label: 'Bağlantılar' },
  { value: 'question', label: 'Sorular' },
]

export function JourneysPage() {
  const navigate = useNavigate()
  const journeys = useJourneys()
  const history = useDiscoveryHistory()
  const start = useStartJourney()
  const remove = useDeleteJourney()
  const [from, setFrom] = useState('psikoloji')
  const [deleting, setDeleting] = useState<Journey | null>(null)
  const [filter, setFilter] = useState<DiscoveryEventKind | 'all'>('all')
  const [limit, setLimit] = useState(12)

  const events = useMemo(() => (history.data ?? []).filter((e) => filter === 'all' || e.kind === filter), [history.data, filter])

  const begin = (input: Parameters<typeof start.mutate>[0]) =>
    start.mutate(input, {
      onSuccess: (j) => void navigate(`/app/journeys/${j.id}`),
      onError: (e) => toast.error(getErrorMessage(e)),
    })

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header>
        <p className="eyebrow">Keşif</p>
        <h1 className="h1 mt-2">Yolculuklar</h1>
        <p className="mt-2 max-w-xl text-t2">Bir konudan başla, bağlantıları izle ve merakının çizdiği yolu kaydet.</p>
      </header>

      <form
        className="panel mt-8 flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          begin({ from })
        }}
      >
        <label className="flex flex-1 flex-col gap-[7px]">
          <span className="text-[13px] font-medium text-t2">Başlangıç konusu</span>
          <Select value={from} onChange={(e) => setFrom(e.target.value)}>
            {CATALOG.filter((t) => t.links.length > 0).map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title}
              </option>
            ))}
          </Select>
        </label>
        <Button type="submit" variant="primary" className="h-11" loading={start.isPending}>
          <Route /> Yolculuk başlat
        </Button>
      </form>

      <div className="mt-10 grid grid-cols-1 gap-10 xl:grid-cols-[1fr_420px]">
        <div className="flex flex-col gap-10">
          <section aria-labelledby="my-journeys">
            <h2 id="my-journeys" className="h2">
              Yolculuklarım
            </h2>
            <div className="mt-5" aria-busy={journeys.isPending}>
              {journeys.isPending ? (
                <Skeleton className="h-28 rounded-r3" />
              ) : journeys.isError ? (
                <ErrorState error={journeys.error} onRetry={() => void journeys.refetch()} />
              ) : journeys.data.length === 0 ? (
                <p className="text-sm text-t3">Henüz bir yolculuğun yok. Yukarıdan bir konu seçerek başla ya da örnek yolculuklardan birini dene.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {journeys.data.map((j) => (
                    <li key={j.id} className="group relative flex items-center gap-4 rounded-r3 border border-b1 bg-s1 p-4 hover:border-b3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">
                          <Link to={`/app/journeys/${j.id}`} className="after:absolute after:inset-0">
                            {j.title}
                          </Link>
                        </h3>
                        <p className="mt-1 truncate text-sm text-t2">{chain(j.stops)}</p>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1 w-40 overflow-hidden rounded-full bg-b1" aria-hidden="true">
                            <div className="h-full bg-cyan" style={{ width: `${((j.position + 1) / j.stops.length) * 100}%` }} />
                          </div>
                          <span className="font-mono text-xs text-t3">
                            Durak {j.position + 1}/{j.stops.length} · {relativeTime(j.updatedAt)}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`${j.title} yolculuğunu sil`} onClick={() => setDeleting(j)}>
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section aria-labelledby="featured-journeys">
            <h2 id="featured-journeys" className="h2">
              Örnek yolculuklar
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {FEATURED_JOURNEYS.map((f) => (
                <li key={f.id} className="flex flex-col rounded-r3 border border-b1 bg-s1 p-5">
                  <p className="eyebrow">
                    {f.stops.length} durak · ~{f.minutes} dk · {f.author}
                  </p>
                  <h3 className="mt-2 font-serif text-xl">{f.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-t2">{chain(f.stops)}</p>
                  <Button className="mt-4 self-start" onClick={() => begin({ from: f.stops[0], stops: f.stops, title: f.title })} disabled={start.isPending}>
                    <Play /> Bu yolculuğa çık
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="history">
          <div className="flex items-center justify-between">
            <h2 id="history" className="h2">
              Keşif geçmişi
            </h2>
          </div>
          <div role="group" aria-label="Geçmişi filtrele" className="mt-4 flex flex-wrap gap-1.5">
            {HISTORY_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className="h-8 rounded-full border border-b1 bg-s2 px-3 text-xs font-medium text-t2 aria-pressed:border-cyan/30 aria-pressed:bg-cyan/12 aria-pressed:text-cyan"
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="mt-6">
            {history.isPending ? <Skeleton className="h-64" /> : history.isError ? <ErrorState error={history.error} onRetry={() => void history.refetch()} /> : <DiscoveryTimeline events={events.slice(0, limit)} />}
            {events.length > limit ? (
              <Button variant="ghost" className="mt-4" onClick={() => setLimit((l) => l + 12)}>
                Daha fazla göster ({events.length - limit})
              </Button>
            ) : null}
          </div>
        </section>
      </div>
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Yolculuk silinsin mi?"
        description={`“${deleting?.title ?? ''}” silinecek. Keşif geçmişin korunur.`}
        confirmLabel="Yolculuğu sil"
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </div>
  )
}
