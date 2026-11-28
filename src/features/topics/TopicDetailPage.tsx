import { ArrowLeft, Compass, Pencil, Star, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { NodeKindChip } from '@/components/molecules/NodeKindChip'
import { PageLoader } from '@/components/molecules/PageLoader'
import { ErrorState } from '@/components/molecules/StateViews'
import { TopicConnections } from '@/features/connections/TopicConnections'
import { CATALOG } from '@/data/catalog'
import { formatDate, relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useTopic, useTopics } from './api'
import { useTopicActions } from './useTopicActions'

export function TopicDetailPage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const { data: topic, isPending, isError, error, refetch } = useTopic(topicId)
  const { data: all } = useTopics()
  const { dialogs, edit, remove, toggleFavorite } = useTopicActions({ onDeleted: () => void navigate('/app/topics') })

  if (isPending) return <PageLoader />
  if (isError) return <ErrorState title="Konu açılamadı" error={error} onRetry={() => void refetch()} />

  const catalogMatch = CATALOG.find((c) => c.title.toLocaleLowerCase('tr') === topic.title.toLocaleLowerCase('tr'))
  const current = all?.find((t) => t.id === topic.id) ?? topic

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <Link to="/app/topics" className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-3' })}>
        <ArrowLeft /> Konular
      </Link>
      <div className="mt-6 grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]">
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <NodeKindChip kind={current.kind} />
            <span className="text-sm text-t3">{current.category}</span>
          </div>
          <h1 className={cn('h1 mt-4', current.kind === 'question' && 'italic')}>{current.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-t2">{current.description || 'Bu konu için henüz bir açıklama yazılmamış.'}</p>
          <p className="mt-6 text-xs text-t3">
            Oluşturuldu {formatDate(current.createdAt)} · Güncellendi {relativeTime(current.updatedAt)}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => edit(current)}>
              <Pencil /> Düzenle
            </Button>
            <Button variant={current.favorite ? 'primary' : 'secondary'} aria-pressed={current.favorite} onClick={() => toggleFavorite(current)}>
              <Star /> {current.favorite ? 'Favorilerde' : 'Favorilere ekle'}
            </Button>
            {catalogMatch ? (
              <Link to={`/app/discover/${catalogMatch.slug}`} className={buttonVariants({ variant: 'secondary' })}>
                <Compass /> Keşifte aç
              </Link>
            ) : null}
            <Button variant="danger" onClick={() => remove(current)}>
              <Trash2 /> Sil
            </Button>
          </div>
        </article>
        <TopicConnections topic={current} allTopics={all ?? []} />
      </div>
      {dialogs}
    </div>
  )
}
