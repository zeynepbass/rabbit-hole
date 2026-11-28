import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { NodeShape } from '@/components/atoms/NodeShape'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import { NODE_KINDS } from '@/types/graph'
import type { EditorActions } from '../hooks/useEditorActions'
import { useEditorStore } from '../store/editor-store'

export function NodeListPanel({ actions, onClose }: { actions: EditorActions; onClose: () => void }) {
  const nodes = useEditorStore((s) => s.nodes)
  const edges = useEditorStore((s) => s.edges)
  const selectedId = useEditorStore((s) => s.selectedId)
  const [filter, setFilter] = useState('')

  const degree = useMemo(() => {
    const d = new Map<string, number>()
    for (const e of edges) {
      d.set(e.source, (d.get(e.source) ?? 0) + 1)
      d.set(e.target, (d.get(e.target) ?? 0) + 1)
    }
    return d
  }, [edges])

  const groups = useMemo(() => {
    const q = filter.trim().toLocaleLowerCase('tr')
    return NODE_KINDS.map((kind) => ({
      kind,
      items: nodes
        .filter((n) => n.data.kind === kind && (!q || n.data.label.toLocaleLowerCase('tr').includes(q)))
        .sort((a, b) => a.data.label.localeCompare(b.data.label, 'tr')),
    })).filter((g) => g.items.length)
  }, [nodes, filter])

  return (
    <section
      aria-label="Konu listesi"
      className="absolute inset-0 z-30 flex flex-col bg-s1 md:inset-auto md:top-4 md:bottom-4 md:left-20 md:w-[300px] md:rounded-r3 md:border md:border-b2 md:shadow-sh3"
    >
      <div className="flex items-center justify-between border-b border-b1 px-4 py-3">
        <h2 className="text-sm font-semibold">
          Konu listesi <span className="font-mono text-xs text-t3">{nodes.length}</span>
        </h2>
        <button type="button" onClick={onClose} aria-label="Konu listesini kapat" className="grid size-9 place-items-center rounded-lg text-t2 hover:bg-s2 hover:text-t1">
          <X className="size-4" />
        </button>
      </div>
      <div className="relative px-4 py-3">
        <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-t3" aria-hidden="true" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Listede filtrele"
          placeholder="Filtrele…"
          className="h-10 w-full rounded-r2 border border-b2 bg-deep pl-9 text-sm focus:border-cyan focus:outline-none"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 scrollbar-thin">
        {groups.length === 0 ? <p className="px-3 py-6 text-center text-sm text-t3">Eşleşen konu yok.</p> : null}
        {groups.map((g) => (
          <div key={g.kind} className="mb-3">
            <h3 className="eyebrow flex items-center gap-2 px-2 py-2">
              <NodeShape kind={g.kind} size={12} /> {NODE_KIND_META[g.kind].label} · {g.items.length}
            </h3>
            <ul>
              {g.items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    aria-current={n.id === selectedId ? 'true' : undefined}
                    onClick={() => {
                      actions.focusNode(n.id)
                      if (window.matchMedia('(max-width: 767px)').matches) onClose()
                    }}
                    className={cn('flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-s2', n.id === selectedId && 'bg-cyan/10 text-cyan')}
                  >
                    <span className={cn('min-w-0 flex-1 truncate', n.data.kind === 'question' && 'italic')}>{n.data.label}</span>
                    <span className="font-mono text-[11px] text-t3" aria-label={`${degree.get(n.id) ?? 0} bağlantı`}>
                      {degree.get(n.id) ?? 0}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
