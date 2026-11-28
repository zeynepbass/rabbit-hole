import { ArrowLeft, ArrowRight, Calendar, ChevronUp, Clock, Crosshair, Link2, Plus, Trash2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { Kbd } from '@/components/atoms/Chip'
import { Input, Textarea } from '@/components/atoms/Input'
import { NodeShape } from '@/components/atoms/NodeShape'
import { NodeKindChip } from '@/components/molecules/NodeKindChip'
import { SegmentedControl } from '@/components/molecules/SegmentedControl'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { formatDate, relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { NODE_KINDS, type NodeSize, type TopicNodeData } from '@/types/graph'
import type { EditorActions } from '../hooks/useEditorActions'
import { useEditorStore } from '../store/editor-store'
import type { TopicNode } from '../types'
import { EdgeKindOptions } from './EdgeKindDialog'

export type PanelTab = 'detail' | 'notes' | 'sources' | 'props'

function DraftText({
  value,
  onCommit,
  label,
  multiline,
  className,
  placeholder,
  readOnly,
}: {
  value: string
  onCommit: (v: string) => void
  label: string
  multiline?: boolean
  className?: string
  placeholder?: string
  readOnly: boolean
}) {
  const [draft, setDraft] = useState(value)
  const commit = () => draft !== value && onCommit(draft)
  const common = {
    value: draft,
    'aria-label': label,
    placeholder,
    readOnly,
    onChange: (e: { target: { value: string } }) => setDraft(e.target.value),
    onBlur: commit,
  }
  return multiline ? (
    <Textarea {...common} className={className} />
  ) : (
    <Input
      {...common}
      className={className}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          setDraft(value)
          e.currentTarget.blur()
        }
      }}
    />
  )
}

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-b border-b1 px-5 py-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="eyebrow">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

function RelatedList({ node, actions }: { node: TopicNode; actions: EditorActions }) {
  const edges = useEditorStore((s) => s.edges)
  const nodes = useEditorStore((s) => s.nodes)
  const readOnly = useEditorStore((s) => s.readOnly)
  const related = edges
    .filter((e) => e.source === node.id || e.target === node.id)
    .map((e) => {
      const otherId = e.source === node.id ? e.target : e.source
      return { edge: e, other: nodes.find((n) => n.id === otherId), outgoing: e.source === node.id }
    })
    .filter((r): r is typeof r & { other: TopicNode } => Boolean(r.other))
  return (
    <Section
      title={`İlişkili konular · ${related.length}`}
      aside={
        readOnly ? null : (
          <button type="button" onClick={() => actions.addRelated(node.id)} className="text-xs font-semibold text-cyan hover:underline">
            + Ekle
          </button>
        )
      }
    >
      {related.length === 0 ? (
        <p className="text-sm text-t3">Henüz bağlantı yok. “Bağlan” ile bir ilişki kur.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {related.map(({ edge, other, outgoing }) => {
            const meta = EDGE_KIND_META[edge.data?.kind ?? 'contains']
            return (
              <li key={edge.id}>
                <button type="button" onClick={() => actions.focusNode(other.id)} className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-s2">
                  <NodeShape kind={other.data.kind} size={14} />
                  <span className={cn('min-w-0 flex-1 truncate', other.data.kind === 'question' && 'italic')}>{other.data.label}</span>
                  <span className="flex items-center gap-1 font-mono text-[11px] text-t3">
                    {meta.directed && !outgoing ? <ArrowLeft className="size-3" aria-label="gelen" /> : null}
                    {meta.verb}
                    {meta.directed && outgoing ? <ArrowRight className="size-3" aria-label="giden" /> : null}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}

function SourcesEditor({ node, readOnly }: { node: TopicNode; readOnly: boolean }) {
  const [draft, setDraft] = useState('')
  const sources = node.data.sources ?? []
  const update = (next: string[]) => useEditorStore.getState().updateNode(node.id, { sources: next })
  return (
    <Section title={`Kaynaklar · ${sources.length}`}>
      {sources.length === 0 ? <p className="mb-3 text-sm text-t3">Kitap, makale ya da bağlantı ekle.</p> : null}
      <ul className="mb-3 flex flex-col gap-2">
        {sources.map((src, i) => (
          <li key={`${src}-${i}`} className="flex items-start gap-2 rounded-lg border border-b1 bg-s2 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 break-words">{src}</span>
            {readOnly ? null : (
              <button type="button" onClick={() => update(sources.filter((_, j) => j !== i))} aria-label={`${src} kaynağını kaldır`} className="text-t3 hover:text-danger-text">
                <X className="size-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {readOnly ? null : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const v = draft.trim()
            if (!v) return
            update([...sources, v.slice(0, 300)])
            setDraft('')
          }}
        >
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ör. Kahneman, 2011" aria-label="Yeni kaynak" />
          <Button type="submit" variant="secondary" className="h-11" aria-label="Kaynak ekle">
            <Plus />
          </Button>
        </form>
      )}
    </Section>
  )
}

function NodeDetails({ node, actions, tab, onTab }: { node: TopicNode; actions: EditorActions; tab: PanelTab; onTab: (t: PanelTab) => void }) {
  const readOnly = useEditorStore((s) => s.readOnly)
  const update = (patch: Partial<TopicNodeData>) => useEditorStore.getState().updateNode(node.id, patch)
  const d = node.data
  return (
    <>
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between">
          <NodeKindChip kind={d.kind} />
          <div className="flex gap-0.5">
            <Button variant="ghost" size="icon-sm" aria-label="Odakla" onClick={() => actions.focusNode(node.id)}>
              <Crosshair />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Paneli kapat" onClick={() => useEditorStore.getState().select(null)}>
              <X />
            </Button>
          </div>
        </div>
        <DraftText
          key={`label-${node.id}-${d.label}`}
          label="Konu başlığı"
          value={d.label}
          readOnly={readOnly}
          onCommit={(v) => v.trim() && update({ label: v.trim().slice(0, 120) })}
          className="mt-3 h-auto border-transparent bg-transparent px-0 py-1 font-serif text-[30px] leading-tight font-medium focus:border-b2 focus:px-2"
        />
        <DraftText
          key={`desc-${node.id}`}
          multiline
          label="Açıklama"
          value={d.description ?? ''}
          readOnly={readOnly}
          placeholder={readOnly ? 'Açıklama yok.' : 'Bu konu neyi anlatıyor?'}
          onCommit={(v) => update({ description: v })}
          className="mt-1 min-h-20 border-transparent bg-transparent px-0 text-[15px] text-t2 focus:border-b2 focus:px-2"
        />
      </div>
      <Tabs value={tab} onValueChange={(v) => onTab(v as PanelTab)} className="mt-2">
        <TabsList className="px-5">
          <TabsTrigger value="detail">Detay</TabsTrigger>
          <TabsTrigger value="notes">Notlar</TabsTrigger>
          <TabsTrigger value="sources">
            Kaynaklar <span className="font-mono text-xs text-t3">{d.sources?.length ?? 0}</span>
          </TabsTrigger>
          <TabsTrigger value="props">Özellikler</TabsTrigger>
        </TabsList>
        <TabsContent value="detail">
          <RelatedList node={node} actions={actions} />
          {d.thought ? (
            <Section title="Kişisel düşünce">
              <blockquote className="border-l-2 border-ember pl-4 font-serif text-[18px] leading-relaxed italic">“{d.thought}”</blockquote>
            </Section>
          ) : null}
        </TabsContent>
        <TabsContent value="notes">
          <Section title="Notlar">
            <DraftText key={`notes-${node.id}`} multiline label="Notlar" value={d.notes ?? ''} readOnly={readOnly} placeholder="Öğrendiklerini, bağlantıları, alıntıları yaz…" onCommit={(v) => update({ notes: v })} className="min-h-36" />
          </Section>
          <Section title="Kişisel düşünce">
            <DraftText key={`thought-${node.id}`} multiline label="Kişisel düşünce" value={d.thought ?? ''} readOnly={readOnly} placeholder="Bu konu sana ne düşündürüyor?" onCommit={(v) => update({ thought: v })} className="min-h-24 font-serif italic" />
          </Section>
        </TabsContent>
        <TabsContent value="sources">
          <SourcesEditor node={node} readOnly={readOnly} />
        </TabsContent>
        <TabsContent value="props">
          <Section title="Görünüm">
            <fieldset disabled={readOnly} className="flex flex-col gap-4">
              <div>
                <p className="mb-2 text-[13px] text-t2">Tür</p>
                <SegmentedControl
                  label="Düğüm türü"
                  value={d.kind}
                  onChange={(kind) => update({ kind })}
                  options={NODE_KINDS.map((k) => ({ value: k, label: <NodeShape kind={k} size={16} />, ariaLabel: NODE_KIND_META[k].label }))}
                />
              </div>
              <div>
                <p className="mb-2 text-[13px] text-t2">Boyut</p>
                <SegmentedControl<NodeSize>
                  label="Düğüm boyutu"
                  value={d.size ?? 'M'}
                  onChange={(size) => update({ size })}
                  options={[
                    { value: 'S', label: 'Küçük' },
                    { value: 'M', label: 'Orta' },
                    { value: 'L', label: 'Büyük' },
                  ]}
                />
              </div>
              <div>
                <p className="mb-2 text-[13px] text-t2">Durum</p>
                <SegmentedControl
                  label="Keşif durumu"
                  value={d.status ?? 'exploring'}
                  onChange={(status) => update({ status })}
                  options={[
                    { value: 'exploring', label: 'Keşfediliyor' },
                    { value: 'done', label: 'Tamamlandı' },
                  ]}
                />
              </div>
            </fieldset>
          </Section>
          <div className="flex items-center justify-between px-5 py-4 text-xs text-t3">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" /> Oluşturuldu {formatDate(d.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" /> {relativeTime(d.updatedAt)}
            </span>
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}

function EdgeInspector() {
  const edge = useEditorStore((s) => s.edges.find((e) => e.selected))
  const nodes = useEditorStore((s) => s.nodes)
  const readOnly = useEditorStore((s) => s.readOnly)
  if (!edge) return null
  const label = (id: string) => nodes.find((n) => n.id === id)?.data.label ?? ''
  return (
    <div className="p-5">
      <p className="eyebrow">Bağlantı</p>
      <p className="mt-3 text-[15px]">
        <strong>{label(edge.source)}</strong> <span className="text-t3">→</span> <strong>{label(edge.target)}</strong>
      </p>
      <div className="mt-5">
        {readOnly ? (
          <p className="text-sm text-t2">{EDGE_KIND_META[edge.data?.kind ?? 'contains'].label}</p>
        ) : (
          <EdgeKindOptions value={edge.data?.kind ?? 'contains'} onChange={(k) => useEditorStore.getState().setEdgeKind(edge.id, k)} />
        )}
      </div>
      {readOnly ? null : (
        <Button variant="danger" className="mt-5 w-full" onClick={() => useEditorStore.getState().deleteEdges([edge.id])}>
          <Trash2 /> Bağlantıyı sil
        </Button>
      )}
    </div>
  )
}

function Overview({ description }: { description: string }) {
  const nodes = useEditorStore((s) => s.nodes)
  const readOnly = useEditorStore((s) => s.readOnly)
  const counts = NODE_KINDS.map((k) => ({ kind: k, count: nodes.filter((n) => n.data.kind === k).length }))
  const shortcuts: [string, string][] = [
    ['N', 'Düğüm ekle'],
    ['Q', 'Soru ekle'],
    ['C', 'Bağla'],
    ['E', 'Yeniden adlandır'],
    ['F', 'Odak modu'],
    ['⌫', 'Sil'],
    ['⌘Z', 'Geri al'],
    ['⇧1', 'Ekrana sığdır'],
  ]
  return (
    <>
      <Section title="Bu harita">
        <p className="text-sm text-t2">{description || 'Açıklama eklenmemiş.'}</p>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {counts.map(({ kind, count }) => (
            <li key={kind} className="flex items-center gap-2 rounded-lg border border-b1 bg-s2 px-3 py-2 text-sm">
              <NodeShape kind={kind} size={14} />
              <span className="flex-1 text-t2">{NODE_KIND_META[kind].label}</span>
              <span className="font-mono text-xs tabular">{count}</span>
            </li>
          ))}
        </ul>
      </Section>
      {readOnly ? null : (
        <Section title="Kısayollar">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-[13px] text-t2">
            {shortcuts.map(([k, l]) => (
              <li key={k} className="flex items-center gap-2">
                <Kbd>{k}</Kbd> {l}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-t3">Boş alana çift tıkla: yeni düğüm. Sağ tık: bağlam menüsü. Shift + sürükle: çoklu seçim.</p>
        </Section>
      )}
    </>
  )
}

interface NodePanelProps {
  actions: EditorActions
  mapDescription: string
  tab: PanelTab
  onTab: (t: PanelTab) => void
}

export function NodePanel({ actions, mapDescription, tab, onTab }: NodePanelProps) {
  const node = useEditorStore((s) => (s.selectedId ? s.nodes.find((n) => n.id === s.selectedId) : undefined))
  const hasEdge = useEditorStore((s) => s.edges.some((e) => e.selected))
  const readOnly = useEditorStore((s) => s.readOnly)
  const [expanded, setExpanded] = useState(false)
  const hasSelection = Boolean(node) || hasEdge

  return (
    <aside
      aria-label={node ? `${node.data.label} detayları` : 'Harita paneli'}
      className={cn(
        'z-20 flex flex-col border-b2 bg-s1',
        'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:rounded-t-[28px] max-lg:border-t max-lg:shadow-sh3 max-lg:transition-[max-height] max-lg:duration-300 max-lg:ease-rh',
        expanded ? 'max-lg:max-h-[88dvh]' : 'max-lg:max-h-[52dvh]',
        !hasSelection && 'max-lg:hidden',
        'lg:w-[360px] lg:shrink-0 lg:border-l',
      )}
    >
      <button
        type="button"
        className="flex h-7 shrink-0 items-center justify-center lg:hidden"
        onClick={() => setExpanded((e) => !e)}
        aria-label={expanded ? 'Paneli küçült' : 'Paneli büyüt'}
        aria-expanded={expanded}
      >
        <span className="h-1 w-10 rounded-full bg-b3" aria-hidden="true" />
        <ChevronUp className={cn('sr-only', expanded && 'rotate-180')} />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
        {node ? <NodeDetails key={node.id} node={node} actions={actions} tab={tab} onTab={onTab} /> : hasEdge ? <EdgeInspector /> : <Overview description={mapDescription} />}
      </div>
      {node && !readOnly ? (
        <div className="flex shrink-0 gap-2 border-t border-b1 p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <Button className="h-12 flex-1 lg:h-10" onClick={() => actions.addRelated(node.id)}>
            <Plus /> İlgili konu
          </Button>
          <Button className="h-12 flex-1 lg:h-10" onClick={() => actions.connectFromSelection(node.id)}>
            <Link2 /> Bağlan
          </Button>
          <Button variant="danger" className="h-12 w-12 px-0 lg:h-10 lg:w-10" aria-label={`${node.data.label} düğümünü sil`} onClick={actions.deleteSelection}>
            <Trash2 />
          </Button>
        </div>
      ) : null}
    </aside>
  )
}
