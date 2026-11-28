import { CircleHelp, Crosshair, FileText, Link2, Pencil, Plus, Shapes, Trash2 } from 'lucide-react'
import { ContextMenu } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { NodeShape } from '@/components/atoms/NodeShape'
import { menuItem, menuSurface } from '@/components/ui/dropdown-menu'
import { EDGE_KIND_META, NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import { EDGE_KINDS, NODE_KINDS } from '@/types/graph'
import type { EditorActions } from '../hooks/useEditorActions'
import { useEditorStore } from '../store/editor-store'
import { EdgeKindSample } from './EdgeKindDialog'

export type MenuTarget = { type: 'node'; id: string } | { type: 'edge'; id: string } | { type: 'pane'; x: number; y: number } | null

interface Props {
  target: MenuTarget
  actions: EditorActions
  onOpenNotes: (id: string) => void
  children: ReactNode
}

const Item = ({ className, danger, ...props }: ComponentProps<typeof ContextMenu.Item> & { danger?: boolean }) => (
  <ContextMenu.Item className={cn(menuItem, danger && 'text-danger-text [&_svg]:text-danger-text', className)} {...props} />
)
const Sep = () => <ContextMenu.Separator className="mx-1 my-[5px] h-px bg-b1" />
const Kbd = ({ children }: { children: ReactNode }) => <span className="ml-auto font-mono text-[11px] text-t3">{children}</span>

export function EditorContextMenu({ target, actions, onOpenNotes, children }: Props) {
  const readOnly = useEditorStore((s) => s.readOnly)
  const store = useEditorStore.getState
  const node = target?.type === 'node' ? store().nodes.find((n) => n.id === target.id) : undefined
  const edge = target?.type === 'edge' ? store().edges.find((e) => e.id === target.id) : undefined

  return (
    <ContextMenu.Root modal={false}>
      <ContextMenu.Trigger asChild disabled={readOnly && target?.type !== 'node'}>
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className={menuSurface} collisionPadding={8}>
          {node ? (
            <>
              <ContextMenu.Label className="eyebrow truncate px-2.5 pt-1.5 pb-1">{node.data.label}</ContextMenu.Label>
              <Item onSelect={() => actions.focusNode(node.id)}>
                <Crosshair /> Odakla
              </Item>
              {readOnly ? null : (
                <>
                  <Item onSelect={() => store().setEditing(node.id)}>
                    <Pencil /> Yeniden adlandır <Kbd>E</Kbd>
                  </Item>
                  <Item onSelect={() => actions.addRelated(node.id)}>
                    <Plus /> İlgili konu ekle <Kbd>N</Kbd>
                  </Item>
                  <Item onSelect={() => actions.addRelated(node.id, 'question')}>
                    <CircleHelp /> Soru sor <Kbd>Q</Kbd>
                  </Item>
                  <Item onSelect={() => actions.connectFromSelection(node.id)}>
                    <Link2 /> Bağlantı oluştur <Kbd>C</Kbd>
                  </Item>
                  <Item onSelect={() => onOpenNotes(node.id)}>
                    <FileText /> Not ekle
                  </Item>
                  <ContextMenu.Sub>
                    <ContextMenu.SubTrigger className={menuItem}>
                      <Shapes /> Tür değiştir
                    </ContextMenu.SubTrigger>
                    <ContextMenu.Portal>
                      <ContextMenu.SubContent className={menuSurface} sideOffset={4}>
                        <ContextMenu.RadioGroup value={node.data.kind} onValueChange={(v) => store().updateNode(node.id, { kind: v as (typeof NODE_KINDS)[number] })}>
                          {NODE_KINDS.map((k) => (
                            <ContextMenu.RadioItem key={k} value={k} className={cn(menuItem, 'data-[state=checked]:text-cyan')}>
                              <NodeShape kind={k} size={16} /> {NODE_KIND_META[k].label}
                            </ContextMenu.RadioItem>
                          ))}
                        </ContextMenu.RadioGroup>
                      </ContextMenu.SubContent>
                    </ContextMenu.Portal>
                  </ContextMenu.Sub>
                  <Sep />
                  <Item
                    danger
                    onSelect={() => {
                      store().select(node.id)
                      actions.deleteSelection()
                    }}
                  >
                    <Trash2 /> Sil <Kbd>⌫</Kbd>
                  </Item>
                </>
              )}
            </>
          ) : edge ? (
            <>
              <ContextMenu.Label className="eyebrow px-2.5 pt-1.5 pb-1">Bağlantı türü</ContextMenu.Label>
              <ContextMenu.RadioGroup value={edge.data?.kind} onValueChange={(v) => store().setEdgeKind(edge.id, v as (typeof EDGE_KINDS)[number])}>
                {EDGE_KINDS.map((k) => (
                  <ContextMenu.RadioItem key={k} value={k} className={cn(menuItem, 'data-[state=checked]:text-cyan')}>
                    <EdgeKindSample kind={k} /> {EDGE_KIND_META[k].label}
                  </ContextMenu.RadioItem>
                ))}
              </ContextMenu.RadioGroup>
              <Sep />
              <Item danger onSelect={() => store().deleteEdges([edge.id])}>
                <Trash2 /> Bağlantıyı sil
              </Item>
            </>
          ) : target?.type === 'pane' ? (
            <>
              <ContextMenu.Label className="eyebrow px-2.5 pt-1.5 pb-1">Buraya ekle</ContextMenu.Label>
              {NODE_KINDS.map((k) => (
                <Item key={k} onSelect={() => actions.addAt(k, actions.screenToFlow({ x: target.x, y: target.y }))}>
                  <NodeShape kind={k} size={16} /> {NODE_KIND_META[k].label}
                </Item>
              ))}
            </>
          ) : null}
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}
