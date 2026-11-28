import { CircleHelp, Focus, Hand, Link2, List, Map as MapIcon, MousePointer2, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { EditorActions } from '../hooks/useEditorActions'
import { useEditorStore } from '../store/editor-store'

interface ToolButtonProps {
  label: string
  shortcut?: string
  active?: boolean
  onClick: () => void
  children: ReactNode
  disabled?: boolean
}

function ToolButton({ label, shortcut, active, onClick, children, disabled }: ToolButtonProps) {
  return (
    <Tooltip content={shortcut ? `${label} (${shortcut})` : label} side="right">
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          'grid size-10 place-items-center rounded-[10px] border border-transparent text-t2 transition-colors hover:bg-s3 hover:text-t1 disabled:opacity-35 [&_svg]:size-[18px]',
          active && 'border-cyan/30 bg-cyan/12 text-cyan hover:bg-cyan/15 hover:text-cyan',
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

interface RailProps {
  actions: EditorActions
  listOpen: boolean
  onToggleList: () => void
  minimap: boolean
  onToggleMinimap: () => void
}

export function ToolRail({ actions, listOpen, onToggleList, minimap, onToggleMinimap }: RailProps) {
  const tool = useEditorStore((s) => s.tool)
  const focusMode = useEditorStore((s) => s.focusMode)
  const readOnly = useEditorStore((s) => s.readOnly)
  const s = useEditorStore.getState
  return (
    <div role="toolbar" aria-label="Araçlar" aria-orientation="vertical" className="absolute top-1/2 left-4 z-10 hidden -translate-y-1/2 flex-col gap-1 rounded-r3 border border-b2 bg-s1/92 p-1.5 shadow-sh3 backdrop-blur md:flex">
      <ToolButton label="Seç" shortcut="V" active={tool === 'select'} onClick={() => s().setTool('select')}>
        <MousePointer2 />
      </ToolButton>
      <ToolButton label="Kaydır" shortcut="H" active={tool === 'pan'} onClick={() => s().setTool('pan')}>
        <Hand />
      </ToolButton>
      <span className="mx-2 my-1 h-px bg-b1" aria-hidden="true" />
      <ToolButton label="Düğüm ekle" shortcut="N" disabled={readOnly} onClick={() => (s().selectedId ? actions.addRelated(s().selectedId as string) : actions.addAt('concept'))}>
        <Plus />
      </ToolButton>
      <ToolButton label="Bağla" shortcut="C" active={tool === 'connect'} disabled={readOnly} onClick={() => {
          if (tool !== 'connect') return actions.connectFromSelection()
          s().cancelConnection()
          s().setTool('select')
        }}>
        <Link2 />
      </ToolButton>
      <ToolButton label="Soru ekle" shortcut="Q" disabled={readOnly} onClick={() => (s().selectedId ? actions.addRelated(s().selectedId as string, 'question') : actions.addAt('question'))}>
        <CircleHelp />
      </ToolButton>
      <span className="mx-2 my-1 h-px bg-b1" aria-hidden="true" />
      <ToolButton label="Odak modu" shortcut="F" active={focusMode} onClick={() => s().toggleFocusMode()}>
        <Focus />
      </ToolButton>
      <ToolButton label="Konu listesi" shortcut="L" active={listOpen} onClick={onToggleList}>
        <List />
      </ToolButton>
      <ToolButton label="Mini harita" active={minimap} onClick={onToggleMinimap}>
        <MapIcon />
      </ToolButton>
    </div>
  )
}

export function MobileDock({ actions, onToggleList, listOpen }: Pick<RailProps, 'actions' | 'onToggleList' | 'listOpen'>) {
  const tool = useEditorStore((s) => s.tool)
  const readOnly = useEditorStore((s) => s.readOnly)
  const s = useEditorStore.getState
  const item = 'flex h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium text-t3 [&_svg]:size-5'
  return (
    <div role="toolbar" aria-label="Araçlar" className="absolute inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-10 flex items-center gap-1 rounded-[22px] border border-b2 bg-s1/95 p-1.5 shadow-sh3 backdrop-blur md:hidden">
      <button type="button" className={cn(item, tool === 'select' && 'text-cyan')} aria-pressed={tool === 'select'} onClick={() => s().setTool('select')}>
        <MousePointer2 aria-hidden="true" /> Seç
      </button>
      <button type="button" className={cn(item, tool === 'connect' && 'text-cyan')} aria-pressed={tool === 'connect'} disabled={readOnly} onClick={() => actions.connectFromSelection()}>
        <Link2 aria-hidden="true" /> Bağla
      </button>
      <button
        type="button"
        aria-label="Düğüm ekle"
        disabled={readOnly}
        onClick={() => (s().selectedId ? actions.addRelated(s().selectedId as string) : actions.addAt('concept'))}
        className="-mt-6 grid size-14 shrink-0 place-items-center rounded-2xl bg-ember text-on-ember shadow-glow-e disabled:opacity-40"
      >
        <Plus className="size-6" />
      </button>
      <button type="button" className={cn(item)} onClick={() => actions.fit()}>
        <Focus aria-hidden="true" /> Sığdır
      </button>
      <button type="button" className={cn(item, listOpen && 'text-cyan')} aria-pressed={listOpen} onClick={onToggleList}>
        <List aria-hidden="true" /> Liste
      </button>
    </div>
  )
}
