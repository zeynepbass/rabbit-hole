import { Link2, Unlink } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Select } from '@/components/atoms/Input'
import { NodeShape } from '@/components/atoms/NodeShape'
import { useLinkTopics } from '@/features/topics/api'
import { getErrorMessage } from '@/lib/errors'
import type { Topic } from '@/types/domain'

interface Props {
  topic: Topic
  allTopics: Topic[]
}

export function TopicConnections({ topic, allTopics }: Props) {
  const link = useLinkTopics()
  const [candidate, setCandidate] = useState('')
  const related = allTopics.filter((t) => topic.relatedIds.includes(t.id))
  const candidates = allTopics.filter((t) => t.id !== topic.id && !topic.relatedIds.includes(t.id))

  const setLink = (otherId: string, linked: boolean) =>
    link.mutate(
      { a: topic.id, b: otherId, linked },
      {
        onSuccess: () => {
          const other = allTopics.find((t) => t.id === otherId)?.title
          toast.success(linked ? `“${other}” ile bağlandı.` : `“${other}” bağlantısı kaldırıldı.`)
          setCandidate('')
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    )

  return (
    <section aria-labelledby="related-heading" className="panel p-5">
      <h2 id="related-heading" className="eyebrow">
        İlişkili konular · {related.length}
      </h2>
      {related.length === 0 ? (
        <p className="mt-3 text-sm text-t3">Bu konu henüz başka bir konuya bağlı değil.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1">
          {related.map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-s2">
              <NodeShape kind={t.kind} size={16} />
              <Link to={`/app/topics/${t.id}`} className="min-w-0 flex-1 truncate text-sm hover:text-cyan">
                {t.title}
              </Link>
              <span className="hidden text-xs text-t3 sm:inline">{t.category}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`${t.title} bağlantısını kaldır`} onClick={() => setLink(t.id, false)} disabled={link.isPending}>
                <Unlink />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {candidates.length ? (
        <form
          className="mt-4 flex gap-2 border-t border-b1 pt-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (candidate) setLink(candidate, true)
          }}
        >
          <Select value={candidate} onChange={(e) => setCandidate(e.target.value)} aria-label="Bağlanacak konu">
            <option value="">Bir konu seç…</option>
            {candidates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </Select>
          <Button type="submit" className="h-11" disabled={!candidate} loading={link.isPending}>
            <Link2 /> Bağla
          </Button>
        </form>
      ) : null}
    </section>
  )
}
