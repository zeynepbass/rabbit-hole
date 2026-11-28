import { Compass, Library, Search, Waypoints } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useDeferredValue, useId, useMemo, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { NodeShape } from '@/components/atoms/NodeShape'
import { useMyMaps } from '@/features/knowledge-maps/api'
import { useTopics } from '@/features/topics/api'
import { cn } from '@/lib/utils'
import { searchCatalog } from '@/services/discovery.service'
import type { NodeKind } from '@/types/graph'

interface Result {
  id: string
  group: 'Haritalarım' | 'Konularım' | 'Keşfet'
  title: string
  meta: string
  to: string
  kind?: NodeKind
}

const GROUP_ICON = { Haritalarım: Waypoints, Konularım: Library, Keşfet: Compass }

function PaletteBody({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const listId = useId()
  const { data: maps } = useMyMaps()
  const { data: topics } = useTopics()

  const results = useMemo<Result[]>(() => {
    const q = deferred.trim().toLocaleLowerCase('tr')
    const match = (s: string) => !q || s.toLocaleLowerCase('tr').includes(q)
    return [
      ...(maps ?? []).filter((m) => match(m.title)).slice(0, 5).map((m) => ({ id: m.id, group: 'Haritalarım' as const, title: m.title, meta: `${m.nodeCount} düğüm`, to: `/app/maps/${m.id}` })),
      ...(topics ?? []).filter((t) => match(t.title)).slice(0, 5).map((t) => ({ id: t.id, group: 'Konularım' as const, title: t.title, meta: t.category, to: `/app/topics/${t.id}`, kind: t.kind })),
      ...searchCatalog(deferred).slice(0, 6).map((t) => ({ id: t.slug, group: 'Keşfet' as const, title: t.title, meta: `${t.mapCount} harita`, to: `/app/discover/${t.slug}`, kind: t.kind })),
    ]
  }, [deferred, maps, topics])

  const go = (r: Result | undefined) => {
    if (!r) return
    onClose()
    void navigate(r.to)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active])
    }
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b border-b1 px-4">
        <Search className="size-5 text-t3" aria-hidden="true" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
          aria-label="Harita, konu ya da keşif ara"
          placeholder="Konu, harita ya da keşif ara…"
          className="h-14 flex-1 bg-transparent text-[15px] text-t1 placeholder:text-t3 focus:outline-none"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="Arama sonuçları" className="max-h-[60dvh] overflow-y-auto p-2 scrollbar-thin">
        {results.length === 0 ? (
          <li className="px-3 py-10 text-center text-sm text-t2">“{query}” için sonuç yok. Yeni bir konu olarak keşfetmeye ne dersin?</li>
        ) : (
          results.map((r, i) => {
            const Icon = GROUP_ICON[r.group]
            const showHeader = i === 0 || results[i - 1].group !== r.group
            return (
              <li key={`${r.group}-${r.id}`} role="presentation">
                {showHeader ? <p className="eyebrow px-3 pt-3 pb-1.5">{r.group}</p> : null}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r)}
                  className={cn('flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm', i === active && 'bg-s3')}
                >
                  {r.kind ? <NodeShape kind={r.kind} size={16} /> : <Icon className="size-4 text-t3" aria-hidden="true" />}
                  <span className="min-w-0 flex-1 truncate">{r.title}</span>
                  <span className="font-mono text-xs text-t3">{r.meta}</span>
                </div>
              </li>
            )
          })
        )}
      </ul>
    </>
  )
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-void/80 backdrop-blur-[2px]" />
        <DialogPrimitive.Content className="fixed top-[12dvh] left-1/2 z-40 w-[calc(100vw-24px)] max-w-[600px] -translate-x-1/2 overflow-hidden rounded-2xl border border-b2 bg-s1 shadow-sh3 data-[state=open]:animate-rise">
          <DialogPrimitive.Title className="sr-only">Ara</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Haritalarında, konularında ve keşif kataloğunda ara. Yön tuşlarıyla gezin, Enter ile aç.</DialogPrimitive.Description>
          {open ? <PaletteBody onClose={() => onOpenChange(false)} /> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
