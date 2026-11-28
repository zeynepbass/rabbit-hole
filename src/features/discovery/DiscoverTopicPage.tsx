import { ArrowLeft, Plus, Route } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { NodeKindChip } from '@/components/molecules/NodeKindChip'
import { EmptyState } from '@/components/molecules/StateViews'
import { CATALOG_BY_SLUG } from '@/data/catalog'
import { getErrorMessage } from '@/lib/errors'
import { formatNumber } from '@/lib/format'
import { suggestionsFor } from '@/services/discovery.service'
import type { CatalogTopic } from '@/types/domain'
import { useStartJourney, useVisitTopic } from './api'
import { AddToMapDialog } from './components/AddToMapDialog'
import { SuggestionRow } from './components/SuggestionRow'

export function DiscoverTopicPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const topic = CATALOG_BY_SLUG.get(slug)
  const visit = useVisitTopic()
  const start = useStartJourney()
  const [adding, setAdding] = useState<CatalogTopic | null>(null)
  const suggestions = useMemo(() => (topic ? suggestionsFor(topic.slug) : []), [topic])
  const { mutate: recordVisit } = visit

  useEffect(() => {
    if (topic) recordVisit(topic.slug)
  }, [topic, recordVisit])

  if (!topic) {
    return (
      <EmptyState
        className="min-h-[70dvh] justify-center"
        title="Bu konu henüz keşif kataloğunda yok"
        description="Kendi konun olarak ekleyip haritalarına bağlayabilirsin."
        action={
          <Link to="/app/topics" className={buttonVariants({ variant: 'primary' })}>
            Konularıma git
          </Link>
        }
      />
    )
  }

  return (
    <div className="atmosphere min-h-dvh px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <Link to="/app/explore" className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-3' })}>
        <ArrowLeft /> Keşfet
      </Link>
      <div className="mt-6 grid grid-cols-1 gap-10 xl:grid-cols-[1fr_440px]">
        <article>
          <div className="flex flex-wrap items-center gap-3">
            <NodeKindChip kind={topic.kind} />
            <span className="text-sm text-t3">{topic.category}</span>
            <span className="font-mono text-xs text-t3">{formatNumber(topic.mapCount)} haritada</span>
          </div>
          <h1 className="display mt-5">{topic.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-t2">{topic.summary}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => setAdding(topic)}>
              <Plus /> Haritama ekle
            </Button>
            <Button
              loading={start.isPending}
              onClick={() =>
                start.mutate(
                  { from: topic.slug },
                  { onSuccess: (j) => void navigate(`/app/journeys/${j.id}`), onError: (e) => toast.error(getErrorMessage(e)) },
                )
              }
            >
              <Route /> Buradan yolculuk başlat
            </Button>
          </div>
        </article>
        <section aria-labelledby="next-discoveries">
          <h2 id="next-discoveries" className="eyebrow mb-3">
            Buradan nereye? · {suggestions.length}
          </h2>
          {suggestions.length === 0 ? (
            <p className="text-sm text-t3">Bu konudan çıkan bağlantı henüz yok.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {suggestions.map((s) => (
                <li key={s.topic.slug}>
                  <SuggestionRow suggestion={s} onAdd={(x) => setAdding(x.topic)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <AddToMapDialog topic={adding} onOpenChange={(o) => !o && setAdding(null)} />
    </div>
  )
}
