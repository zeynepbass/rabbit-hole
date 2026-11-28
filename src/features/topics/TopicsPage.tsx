import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { Skeleton } from '@/components/atoms/Chip'
import { Input, Select } from '@/components/atoms/Input'
import { NodeShape } from '@/components/atoms/NodeShape'
import { EmptyState, ErrorState } from '@/components/molecules/StateViews'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MAP_CATEGORIES, type MapCategory } from '@/types/domain'
import { NODE_KINDS, type NodeKind } from '@/types/graph'
import { useTopics } from './api'
import { useTopicActions } from './useTopicActions'

export function TopicsPage() {
  const { data: topics, isPending, isError, error, refetch } = useTopics()
  const { dialogs, openCreate, edit, remove, toggleFavorite } = useTopicActions()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<MapCategory | 'all'>('all')
  const [kind, setKind] = useState<NodeKind | 'all'>('all')
  const [onlyFav, setOnlyFav] = useState(false)

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return (topics ?? []).filter(
      (t) =>
        (category === 'all' || t.category === category) &&
        (kind === 'all' || t.kind === kind) &&
        (!onlyFav || t.favorite) &&
        (!q || `${t.title} ${t.description}`.toLocaleLowerCase('tr').includes(q)),
    )
  }, [topics, query, category, kind, onlyFav])

  const titleById = useMemo(() => new Map((topics ?? []).map((t) => [t.id, t.title])), [topics])

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Kişisel kütüphane</p>
          <h1 className="h1 mt-2">Konular</h1>
          <p className="mt-2 max-w-xl text-t2">Merak ettiğin kavramları, soruları ve kaynakları haritalardan bağımsız olarak topla ve birbirine bağla.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus /> Yeni konu
        </Button>
      </header>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <div className="min-w-[220px] flex-1 sm:max-w-sm">
          <Input type="search" icon={<Search />} placeholder="Konularda ara…" aria-label="Konularda ara" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select aria-label="Kategoriye göre filtrele" value={category} onChange={(e) => setCategory(e.target.value as MapCategory | 'all')} className="w-auto min-w-40">
          <option value="all">Tüm kategoriler</option>
          {MAP_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select aria-label="Türe göre filtrele" value={kind} onChange={(e) => setKind(e.target.value as NodeKind | 'all')} className="w-auto min-w-36">
          <option value="all">Tüm türler</option>
          {NODE_KINDS.map((k) => (
            <option key={k} value={k}>
              {NODE_KIND_META[k].label}
            </option>
          ))}
        </Select>
        <Button variant={onlyFav ? 'primary' : 'secondary'} className="h-11" aria-pressed={onlyFav} onClick={() => setOnlyFav((v) => !v)}>
          <Star /> Favoriler
        </Button>
      </div>

      <section className="mt-6" aria-live="polite" aria-busy={isPending}>
        {isPending ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-r3" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : topics.length === 0 ? (
          <EmptyState illustration="first-node" title="Kütüphanen boş" description="İlk konunu ekle; sonra konular arasında bağlantılar kur." action={<Button variant="primary" onClick={openCreate}><Plus /> Konu ekle</Button>} />
        ) : visible.length === 0 ? (
          <EmptyState title="Eşleşen konu yok" description="Filtreleri değiştir ya da bu konuyu oluştur." action={<Button onClick={openCreate}><Plus /> Yeni konu</Button>} />
        ) : (
          <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {visible.map((t) => (
              <li key={t.id} className="group relative flex items-start gap-4 rounded-r3 border border-b1 bg-s1 p-4 transition-colors hover:border-b3">
                <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-xl border border-b1 bg-deep">
                  <NodeShape kind={t.kind} size={20} title={NODE_KIND_META[t.kind].label} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className={cn('text-[16px] font-semibold', t.kind === 'question' && 'italic')}>
                    <Link to={`/app/topics/${t.id}`} className="after:absolute after:inset-0 focus-visible:shadow-none">
                      {t.title}
                    </Link>
                  </h2>
                  <p className="mt-0.5 line-clamp-2 text-sm text-t2">{t.description || 'Açıklama yok.'}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-t3">
                    <span>{t.category}</span>
                    <span>{relativeTime(t.updatedAt)}</span>
                    {t.relatedIds.length ? (
                      <span className="truncate">
                        ↔ {t.relatedIds.map((id) => titleById.get(id)).filter(Boolean).slice(0, 2).join(', ')}
                        {t.relatedIds.length > 2 ? ` +${t.relatedIds.length - 2}` : ''}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="relative z-10 flex gap-0.5">
                  <Button variant="ghost" size="icon-sm" aria-label={t.favorite ? `${t.title} favorilerden çıkar` : `${t.title} favorilere ekle`} aria-pressed={t.favorite} onClick={() => toggleFavorite(t)}>
                    <Star className={cn(t.favorite && 'fill-ember text-ember')} />
                  </Button>
                  <Button variant="ghost" size="icon-sm" aria-label={`${t.title} düzenle`} onClick={() => edit(t)}>
                    <Pencil />
                  </Button>
                  <Button variant="ghost" size="icon-sm" aria-label={`${t.title} sil`} onClick={() => remove(t)}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {dialogs}
    </div>
  )
}
