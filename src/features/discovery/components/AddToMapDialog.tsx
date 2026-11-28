import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Skeleton } from '@/components/atoms/Chip'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { useMyMaps } from '@/features/knowledge-maps/api'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'
import type { CatalogTopic } from '@/types/domain'
import { useAddTopicToMap } from '../api'

interface Props {
  topic: CatalogTopic | null
  connectTo?: string
  onOpenChange: (open: boolean) => void
}

function Body({ topic, connectTo, onDone }: { topic: CatalogTopic; connectTo?: string; onDone: () => void }) {
  const { data: maps, isPending } = useMyMaps()
  const [mapId, setMapId] = useState<string | null>(null)
  const add = useAddTopicToMap()
  const navigate = useNavigate()
  const selected = mapId ?? maps?.[0]?.id ?? null
  if (isPending) return <Skeleton className="h-40" />
  if (!maps?.length)
    return (
      <p className="text-sm text-t2">
        Henüz bir haritan yok.{' '}
        <Link to="/app/maps?new=1" className="font-semibold text-cyan underline">
          İlk haritanı oluştur
        </Link>
        .
      </p>
    )
  return (
    <>
      <div role="radiogroup" aria-label="Hedef harita" className="flex max-h-72 flex-col gap-2 overflow-y-auto scrollbar-thin">
        {maps.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={selected === m.id}
            onClick={() => setMapId(m.id)}
            className={cn('flex min-h-12 items-center gap-3 rounded-xl border border-b1 bg-s2 px-4 text-left text-sm hover:border-b3', selected === m.id && 'border-cyan/60 bg-cyan/10')}
          >
            <span className="min-w-0 flex-1 truncate font-medium">{m.title}</span>
            <span className="font-mono text-xs text-t3">{m.nodeCount} düğüm</span>
            {selected === m.id ? <Check className="size-4 text-cyan" aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="ghost">Vazgeç</Button>
        </DialogClose>
        <Button
          variant="primary"
          loading={add.isPending}
          disabled={!selected}
          onClick={() =>
            selected &&
            add.mutate(
              { mapId: selected, slug: topic.slug, connectTo },
              {
                onSuccess: (r) => {
                  if (r.added) toast.success(`✦ ${topic.title} → ${r.mapTitle}`, { description: 'Yeni keşif haritana eklendi.', action: { label: 'Haritayı aç', onClick: () => void navigate(`/app/maps/${selected}`) } })
                  else toast.info(`${topic.title} zaten “${r.mapTitle}” haritasında.`)
                  onDone()
                },
                onError: (e) => toast.error(getErrorMessage(e)),
              },
            )
          }
        >
          <Plus /> Haritaya ekle
        </Button>
      </DialogFooter>
    </>
  )
}

export function AddToMapDialog({ topic, connectTo, onOpenChange }: Props) {
  return (
    <Dialog open={Boolean(topic)} onOpenChange={onOpenChange}>
      <DialogContent variant="sheet" title="Haritana ekle" description={topic ? `“${topic.title}” hangi haritaya eklensin?` : undefined}>
        {topic ? <Body topic={topic} connectTo={connectTo} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  )
}
