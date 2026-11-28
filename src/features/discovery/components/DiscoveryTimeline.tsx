import { Link } from 'react-router'
import { relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DiscoveryEvent, DiscoveryEventKind } from '@/types/domain'

const KIND: Record<DiscoveryEventKind, { label: string; color: string }> = {
  connection: { label: 'Yeni bağlantı', color: 'bg-moss' },
  question: { label: 'Yeni soru', color: 'bg-rose' },
  added: { label: 'Haritaya eklendi', color: 'bg-cyan' },
  source: { label: 'Kaynak eklendi', color: 'bg-slate' },
  visited: { label: 'Keşfedildi', color: 'bg-violet' },
  journey: { label: 'Yolculuk başladı', color: 'bg-ember' },
}

export function DiscoveryTimeline({ events, emptyText = 'Henüz bir keşif yok.' }: { events: DiscoveryEvent[]; emptyText?: string }) {
  if (!events.length) return <p className="text-sm text-t3">{emptyText}</p>
  return (
    <ol className="relative flex flex-col gap-6 border-l border-b1 pl-6">
      {events.map((e) => {
        const k = KIND[e.kind]
        const title = e.kind === 'question' ? `“${e.title}”` : e.title
        return (
          <li key={e.id} className="relative">
            <span aria-hidden="true" className={cn('absolute top-1.5 -left-[29px] size-2.5 rounded-full ring-4 ring-void', k.color)} />
            <p className="eyebrow" style={{ color: 'inherit' }}>
              <span className="text-t3">{k.label}</span>
            </p>
            <p className={cn('mt-1 text-[16px]', e.kind === 'question' && 'font-serif italic')}>
              {e.topicSlug ? (
                <Link to={`/app/discover/${e.topicSlug}`} className="font-semibold hover:text-cyan">
                  {title}
                </Link>
              ) : (
                <span className="font-semibold">{title}</span>
              )}{' '}
              <span className="text-t2">{e.detail}</span>
            </p>
            <p className="mt-1 text-[13px] text-t3">
              {e.mapId && e.mapTitle ? (
                <>
                  <Link to={`/app/maps/${e.mapId}`} className="hover:text-t1">
                    {e.mapTitle}
                  </Link>{' '}
                  ·{' '}
                </>
              ) : null}
              <time dateTime={e.createdAt}>{relativeTime(e.createdAt)}</time>
            </p>
          </li>
        )
      })}
    </ol>
  )
}
