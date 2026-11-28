import { ArrowLeft, ArrowRight, ChevronLeft, Clock, MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Kbd } from '@/components/atoms/Chip'
import { NodeShape } from '@/components/atoms/NodeShape'
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog'
import { PageLoader } from '@/components/molecules/PageLoader'
import { ErrorState } from '@/components/molecules/StateViews'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { CATALOG_BY_SLUG } from '@/data/catalog'
import { useCurrentUser } from '@/features/auth/api'
import { useHotkey, isTypingTarget } from '@/hooks/useHotkey'
import { getErrorMessage } from '@/lib/errors'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import { suggestionsFor, type Suggestion } from '@/services/discovery.service'
import type { CatalogTopic, Journey } from '@/types/domain'
import { useDeleteJourney, useExtendJourney, useJourney, useSetJourneyPosition } from './api'
import { AddToMapDialog } from './components/AddToMapDialog'
import { JourneyPath } from './components/JourneyPath'
import { SuggestionRow } from './components/SuggestionRow'

function JourneyView({ journey }: { journey: Journey }) {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const setPosition = useSetJourneyPosition()
  const extend = useExtendJourney()
  const remove = useDeleteJourney()
  const [adding, setAdding] = useState<CatalogTopic | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const stops = useMemo(() => journey.stops.map((s) => CATALOG_BY_SLUG.get(s)).filter((t): t is CatalogTopic => Boolean(t)), [journey.stops])
  const pos = Math.min(journey.position, stops.length - 1)
  const current = stops[pos]
  const prev = stops[pos - 1]
  const next = stops[pos + 1]
  const suggestions = useMemo(() => {
    const list = suggestionsFor(current.slug, journey.stops.slice(0, pos + 1))
    if (!next) return list
    return [...list.filter((s) => s.topic.slug === next.slug), ...list.filter((s) => s.topic.slug !== next.slug)]
  }, [current.slug, journey.stops, pos, next])
  const concepts = current.links.filter((l) => l.relation !== 'cites').map((l) => CATALOG_BY_SLUG.get(l.to)).filter((t): t is CatalogTopic => Boolean(t) && t?.kind !== 'reference').slice(0, 4)
  const references = current.links.map((l) => CATALOG_BY_SLUG.get(l.to)).filter((t): t is CatalogTopic => t?.kind === 'reference')

  const go = (index: number) => {
    if (index < 0 || index >= stops.length || index === pos) return
    setPosition.mutate({ id: journey.id, position: index }, { onError: (e) => toast.error(getErrorMessage(e)) })
  }

  const follow = (s: Suggestion) => {
    if (next && s.topic.slug === next.slug) return go(pos + 1)
    extend.mutate({ id: journey.id, slug: s.topic.slug }, { onError: (e) => toast.error(getErrorMessage(e)), onSuccess: () => toast.success(`✦ Yolculuk ${s.topic.title} ile genişledi.`) })
  }

  useHotkey(
    (e) => (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !isTypingTarget(e.target) && !document.querySelector('[role="dialog"]'),
    (e) => go(e.key === 'ArrowRight' ? pos + 1 : pos - 1),
  )

  const relation = prev ? (prev.links.find((l) => l.to === current.slug)?.relation ?? 'leads') : null

  return (
    <div className="flex min-h-dvh flex-col pb-24 md:pb-0">
      <header className="flex flex-wrap items-center gap-3 px-4 pt-5 sm:px-8 lg:px-10">
        <Link to="/app/journeys" className="grid size-11 place-items-center rounded-xl border border-b2 bg-s1 text-t2 hover:text-t1" aria-label="Yolculuklara dön">
          <ChevronLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="eyebrow hidden sm:block">Keşif yolculuğu · {user?.name}</p>
          <h1 className="truncate text-[16px] font-semibold">{journey.title}</h1>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-b2 px-3 py-1.5 text-sm text-t2 sm:flex">
          <Clock className="size-4" aria-hidden="true" /> ~{stops.length * 2} dk
        </span>
        <span className="rounded-full border border-b2 px-3 py-1.5 font-mono text-sm text-t2" aria-live="polite">
          Durak {pos + 1} / {stops.length}
        </span>
        <Button onClick={() => setAdding(current)} aria-label={`${current.title} konusunu haritaya ekle`}>
          <Plus /> <span className="hidden sm:inline">Haritaya ekle</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Yolculuk işlemleri">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem danger onSelect={() => setConfirmDelete(true)}>
              <Trash2 /> Yolculuğu sil
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <div className="mx-4 mt-4 h-0.5 overflow-hidden rounded-full bg-b1 sm:mx-8 lg:mx-10" role="progressbar" aria-label="Yolculuk ilerlemesi" aria-valuemin={1} aria-valuemax={stops.length} aria-valuenow={pos + 1}>
        <div className="h-full bg-[linear-gradient(90deg,var(--color-ember),var(--color-cyan))] transition-[width] duration-500 ease-rh" style={{ width: `${((pos + 1) / stops.length) * 100}%` }} />
      </div>

      <div className="px-4 py-6 sm:px-8 lg:px-10">
        <JourneyPath stops={stops} position={pos} branches={suggestions.filter((s) => s.topic.slug !== next?.slug)} onSelect={go} />
      </div>

      <div className="grid grid-cols-1 flex-1 gap-8 px-4 pb-10 sm:px-8 lg:grid-cols-[280px_1fr_320px] lg:px-10">
        <aside className="order-2 lg:order-1" aria-label="İlişkili kavramlar">
          <h2 className="eyebrow mb-3">İlişkili kavramlar</h2>
          <ul className="flex flex-col gap-2">
            {concepts.length === 0 ? <li className="text-sm text-t3">Bu durakta kayıtlı kavram yok.</li> : null}
            {concepts.map((c) => (
              <li key={c.slug}>
                <Link to={`/app/discover/${c.slug}`} className="flex h-12 items-center gap-3 rounded-xl border border-b1 bg-s1 px-4 text-sm hover:border-b3">
                  <NodeShape kind={c.kind} size={12} /> <span className="truncate">{c.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          {references.length ? (
            <>
              <h2 className="eyebrow mt-6 mb-3">Bu duraktaki kaynak</h2>
              {references.map((r) => (
                <Link key={r.slug} to={`/app/discover/${r.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-s1">
                  <span className="h-14 w-10 shrink-0 rounded-md border border-b2 bg-[linear-gradient(160deg,#1F2438,#0E1120)]" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">{r.title}</span>
                    <span className="block text-xs text-t3">{r.summary.split('.')[0]}</span>
                  </span>
                </Link>
              ))}
            </>
          ) : null}
        </aside>

        <article className="order-1 text-center lg:order-2" aria-live="polite">
          <p className="eyebrow text-cyan">
            Durak {String(pos + 1).padStart(2, '0')} · {NODE_KIND_META[current.kind].label}
          </p>
          <h2 className="display mt-4">{current.title}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-t2">{current.summary}</p>
          {prev && relation ? (
            <p className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-b1 bg-s1 px-4 py-2.5 text-sm">
              <NodeShape kind={prev.kind} size={12} /> <span className="text-t2">{prev.title}</span>
              <span className="rounded-full border border-cyan/30 px-2.5 py-0.5 font-mono text-xs text-cyan">{EDGE_KIND_META[relation].verb} →</span>
              <NodeShape kind={current.kind} size={12} /> <strong>{current.title}</strong>
            </p>
          ) : null}
        </article>

        <aside className="order-3" aria-label="Sonraki olası keşifler">
          <h2 className="eyebrow mb-3">Sonraki olası keşifler</h2>
          {suggestions.length === 0 ? (
            <p className="text-sm text-t3">Bu duraktan çıkan yeni bir yol yok. Yolculuğun burada bir son buldu.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {suggestions.slice(0, 5).map((s) => (
                <li key={s.topic.slug}>
                  <SuggestionRow
                    suggestion={{ ...s, reason: s.topic.slug === next?.slug ? 'Yolculuğun devamı' : s.reason }}
                    highlight={s.topic.slug === next?.slug}
                    onFollow={follow}
                    aside={<span className="sr-only">{s.topic.slug === next?.slug ? 'sıradaki durak' : 'yolculuğu buraya genişlet'}</span>}
                  />
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      <nav aria-label="Duraklar arasında gezin" className="sticky bottom-16 mt-auto flex items-center gap-3 border-t border-b1 bg-void/95 px-4 py-4 backdrop-blur sm:px-8 md:bottom-0 lg:px-10">
        <Button variant="ghost" className="h-auto py-1.5" disabled={!prev} onClick={() => go(pos - 1)}>
          <ArrowLeft />
          <span className="hidden text-left sm:block">
            <span className="block text-xs text-t3">Önceki</span>
            <span className="block text-sm text-t1">{prev?.title ?? '—'}</span>
          </span>
        </Button>
        <div className="mx-auto flex items-center gap-1.5">
          {stops.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => go(i)}
              aria-label={`${i + 1}. durak: ${s.title}`}
              aria-current={i === pos ? 'step' : undefined}
              className={cn('h-2 rounded-full transition-all', i === pos ? 'w-8 bg-cyan' : 'w-2 bg-b3 hover:bg-t3')}
            />
          ))}
        </div>
        <span className="hidden items-center gap-1 text-xs text-t3 lg:flex">
          <Kbd>←</Kbd>
          <Kbd>→</Kbd>
        </span>
        {next ? (
          <Button variant="primary" className="h-auto py-2" onClick={() => go(pos + 1)}>
            <span className="text-left">
              <span className="block text-xs font-medium opacity-80">Sıradaki durak</span>
              <span className="block text-[15px]">{next.title}</span>
            </span>
            <ArrowRight />
          </Button>
        ) : suggestions[0] ? (
          <Button variant="primary" className="h-auto py-2" onClick={() => follow(suggestions[0])} loading={extend.isPending}>
            <span className="text-left">
              <span className="block text-xs font-medium opacity-80">Zinciri genişlet</span>
              <span className="block text-[15px]">{suggestions[0].topic.title}</span>
            </span>
            <ArrowRight />
          </Button>
        ) : null}
      </nav>

      <AddToMapDialog topic={adding} connectTo={prev?.slug} onOpenChange={(o) => !o && setAdding(null)} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Yolculuk silinsin mi?"
        description={`${stops.length} duraklık “${journey.title}” yolculuğu silinecek. Keşif geçmişin korunur.`}
        confirmLabel="Yolculuğu sil"
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(journey.id, {
            onSuccess: () => {
              toast.success('Yolculuk silindi.')
              void navigate('/app/journeys')
            },
          })
        }
      />
    </div>
  )
}

export function JourneyPage() {
  const { journeyId } = useParams()
  const { data, isPending, isError, error, refetch } = useJourney(journeyId)
  if (isPending) return <PageLoader label="Yolculuk yükleniyor" />
  if (isError) return <ErrorState title="Yolculuk açılamadı" error={error} onRetry={() => void refetch()} />
  if (!data.stops.length) return <ErrorState title="Yolculukta durak yok" error={new Error('Bu yolculuğun durakları artık katalogda bulunmuyor.')} />
  return <JourneyView journey={data} />
}
