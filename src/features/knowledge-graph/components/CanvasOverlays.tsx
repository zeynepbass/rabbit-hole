import { useViewportStore } from '@xyflow/react'
import { Link2, Maximize, Minus, Plus, X } from 'lucide-react'
import { NodeShape } from '@/components/atoms/NodeShape'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { NODE_KINDS } from '@/types/graph'
import type { EditorActions } from '../hooks/useEditorActions'
import { useEditorStore } from '../store/editor-store'

export function ZoomControls({ actions }: { actions: EditorActions }) {
  const zoom = useViewportStore((s) => Math.round(s.transform[2] * 100))
  const btn = 'grid size-9 place-items-center rounded-lg text-t2 hover:bg-s3 hover:text-t1 [&_svg]:size-4'
  return (
    <div role="group" aria-label="Yakınlaştırma" className="absolute right-4 bottom-4 z-10 hidden items-center gap-0.5 rounded-xl border border-b2 bg-s1/92 p-1 shadow-sh3 backdrop-blur md:flex">
      <button type="button" className={btn} onClick={actions.zoomOut} aria-label="Uzaklaştır">
        <Minus />
      </button>
      <span className="w-12 text-center font-mono text-xs text-t2 tabular" aria-live="polite" aria-label={`Yakınlaştırma yüzde ${zoom}`}>
        {zoom}%
      </span>
      <button type="button" className={btn} onClick={actions.zoomIn} aria-label="Yakınlaştır">
        <Plus />
      </button>
      <span className="mx-1 h-5 w-px bg-b1" aria-hidden="true" />
      <button type="button" className={btn} onClick={actions.fit} aria-label="Ekrana sığdır (⇧1)" title="Ekrana sığdır (⇧1)">
        <Maximize />
      </button>
    </div>
  )
}

export function Legend() {
  return (
    <ul aria-label="Düğüm türleri" className="absolute bottom-4 left-[238px] z-10 hidden items-center gap-3.5 rounded-xl border border-b2 bg-s1/92 px-3.5 py-2.5 text-xs text-t2 shadow-sh3 backdrop-blur xl:flex">
      {NODE_KINDS.map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <NodeShape kind={k} size={13} /> {NODE_KIND_META[k].label}
        </li>
      ))}
    </ul>
  )
}

export function Counter() {
  const nodes = useEditorStore((s) => s.nodes.length)
  const edges = useEditorStore((s) => s.edges.length)
  return (
    <p className="absolute top-4 right-4 z-10 rounded-xl border border-b2 bg-s1/92 px-3 py-2 font-mono text-xs text-t2 shadow-sh2 backdrop-blur" aria-live="polite">
      {nodes} düğüm · {edges} bağlantı
    </p>
  )
}

export function ConnectBanner() {
  const connectFrom = useEditorStore((s) => s.connectFrom)
  const tool = useEditorStore((s) => s.tool)
  const label = useEditorStore((s) => s.nodes.find((n) => n.id === s.connectFrom)?.data.label)
  if (tool !== 'connect' && !connectFrom) return null
  return (
    <div role="status" className="absolute top-4 left-1/2 z-10 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-3 rounded-xl border border-ember/40 bg-s1/95 py-2 pr-2 pl-4 text-sm shadow-sh3 backdrop-blur">
      <Link2 className="size-4 shrink-0 text-ember" aria-hidden="true" />
      <span className="truncate">{connectFrom ? <><strong>{label}</strong> → hedef düğüme dokun</> : 'Kaynak düğümü seç'}</span>
      <button type="button" onClick={() => useEditorStore.getState().cancelConnection()} className="flex h-8 items-center gap-1 rounded-lg px-2 text-t2 hover:bg-s3 hover:text-t1">
        <X className="size-4" aria-hidden="true" /> İptal
      </button>
    </div>
  )
}
