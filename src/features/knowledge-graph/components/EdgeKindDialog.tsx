import { Check } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { EDGE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import { EDGE_KINDS, type EdgeKind } from '@/types/graph'
import { useEditorStore } from '../store/editor-store'

export function EdgeKindSample({ kind }: { kind: EdgeKind }) {
  const m = EDGE_KIND_META[kind]
  return (
    <svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true" className="shrink-0">
      <path d="M1 5H29" stroke={m.color} strokeWidth={1.6} strokeDasharray={m.dash} strokeLinecap="round" />
      {m.directed ? <path d="M25 1.5L30 5 25 8.5" fill="none" stroke={m.color} strokeWidth={1.5} strokeLinecap="round" /> : null}
    </svg>
  )
}

export function EdgeKindOptions({ value, onChange }: { value: EdgeKind; onChange: (k: EdgeKind) => void }) {
  return (
    <div role="radiogroup" aria-label="Bağlantı türü" className="flex flex-col gap-2">
      {EDGE_KINDS.map((k) => {
        const active = k === value
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(k)}
            className={cn('flex h-13 items-center gap-3 rounded-xl border border-b1 bg-s2 px-4 text-left text-sm transition-colors hover:border-b3', active && 'border-cyan/60 bg-cyan/10')}
          >
            <EdgeKindSample kind={k} />
            <span className="flex-1 font-medium">{EDGE_KIND_META[k].label}</span>
            {active ? <Check className="size-4 text-cyan" aria-hidden="true" /> : null}
          </button>
        )
      })}
    </div>
  )
}

function Body() {
  const pending = useEditorStore((s) => s.pendingConnection)
  const nodes = useEditorStore((s) => s.nodes)
  const [kind, setKind] = useState<EdgeKind>(pending?.kind ?? 'related')
  if (!pending) return null
  const label = (id: string) => nodes.find((n) => n.id === id)?.data.label ?? ''
  return (
    <>
      <p className="mb-4 text-sm text-t2">
        <strong className="text-t1">{label(pending.source)}</strong> → <strong className="text-t1">{label(pending.target)}</strong>
      </p>
      <EdgeKindOptions value={kind} onChange={setKind} />
      <Button
        variant="primary"
        size="lg"
        className="mt-5 w-full"
        onClick={() => {
          const error = useEditorStore.getState().confirmConnection(kind)
          if (error) toast.error(error)
        }}
      >
        Bağlantıyı oluştur
      </Button>
    </>
  )
}

export function EdgeKindDialog() {
  const pending = useEditorStore((s) => s.pendingConnection)
  return (
    <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && useEditorStore.getState().cancelConnection()}>
      <DialogContent variant="sheet" title="Bağlantı türü" description="İki konu arasındaki ilişkiyi seç.">
        {pending ? <Body key={`${pending.source}-${pending.target}`} /> : null}
      </DialogContent>
    </Dialog>
  )
}
