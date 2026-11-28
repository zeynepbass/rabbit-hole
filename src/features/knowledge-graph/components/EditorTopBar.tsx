import { AlertTriangle, ChevronLeft, ChevronRight, Copy, Download, Globe, Loader2, MoreHorizontal, Redo2, RefreshCw, Search, Undo2, Upload, X } from 'lucide-react'
import { forwardRef, useRef, type KeyboardEvent, type Ref } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { Kbd } from '@/components/atoms/Chip'
import { LogoMark } from '@/components/atoms/Logo'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip } from '@/components/ui/tooltip'
import { relativeTime } from '@/lib/format'
import type { KnowledgeMap } from '@/types/domain'
import { VisibilityChip } from '@/features/knowledge-maps/components/VisibilityChip'
import type { SaveStatus } from '../hooks/useAutosave'
import { useEditorStore } from '../store/editor-store'

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status.state === 'error')
    return (
      <button type="button" onClick={onRetry} className="flex items-center gap-1.5 text-xs text-danger-text hover:underline" title={status.message}>
        <AlertTriangle className="size-3.5" aria-hidden="true" /> Kaydedilemedi · Tekrar dene
      </button>
    )
  const text =
    status.state === 'saving' ? 'Kaydediliyor…' : status.state === 'pending' ? 'Kaydedilmemiş değişiklikler' : `Kaydedildi · ${relativeTime(status.at)}`
  return (
    <span className="flex items-center gap-1.5 text-xs text-t3" role="status" aria-live="polite">
      {status.state === 'saving' ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : <span className={status.state === 'saved' ? 'size-1.5 rounded-full bg-moss' : 'size-1.5 rounded-full bg-ember'} aria-hidden="true" />}
      {text}
    </span>
  )
}

interface SearchBoxProps {
  onJump: (id: string) => void
}

export const GraphSearch = forwardRef<HTMLInputElement, SearchBoxProps>(function GraphSearch({ onJump }, ref) {
  const query = useEditorStore((s) => s.searchQuery)
  const matches = useEditorStore((s) => s.matches)
  const cursor = useRef(0)
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && matches.length) {
      e.preventDefault()
      cursor.current = (cursor.current + (e.shiftKey ? matches.length - 1 : 1)) % matches.length
      onJump(matches[cursor.current])
    }
    if (e.key === 'Escape') {
      useEditorStore.getState().setSearch('')
      e.currentTarget.blur()
    }
  }
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-t3" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        value={query}
        onChange={(e) => {
          cursor.current = -1
          useEditorStore.getState().setSearch(e.target.value)
        }}
        onKeyDown={onKeyDown}
        placeholder="Grafta ara: konu, not, kaynak…"
        aria-label="Grafta ara"
        aria-describedby="rh-search-count"
        className="h-10 w-full rounded-r2 border border-b2 bg-deep pr-24 pl-9 text-sm text-t1 placeholder:text-t3 focus:border-cyan focus:shadow-[0_0_0_4px_rgba(92,225,230,.12)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <span id="rh-search-count" className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5 font-mono text-[11px] text-t3">
        {query ? (
          <>
            <span aria-live="polite">{matches.length ? `${matches.length} eşleşme` : 'Sonuç yok'}</span>
            <button type="button" onClick={() => useEditorStore.getState().setSearch('')} aria-label="Aramayı temizle" className="grid size-6 place-items-center rounded text-t3 hover:text-t1">
              <X className="size-3.5" />
            </button>
          </>
        ) : (
          <Kbd>⌘F</Kbd>
        )}
      </span>
    </div>
  )
})

interface EditorTopBarProps {
  map: KnowledgeMap
  status: SaveStatus
  onRetrySave: () => void
  searchRef: Ref<HTMLInputElement>
  onJump: (id: string) => void
  onExport: () => void
  onImport: () => void
  onReload: () => void
  onPublish: () => void
  onDuplicate: () => void
  publishing: boolean
  duplicating: boolean
}

export function EditorTopBar(props: EditorTopBarProps) {
  const { map, status, onRetrySave, searchRef, onJump, onExport, onImport, onReload, onPublish, onDuplicate, publishing, duplicating } = props
  const readOnly = useEditorStore((s) => s.readOnly)
  const canUndo = useEditorStore((s) => s.past.length > 0)
  const canRedo = useEditorStore((s) => s.future.length > 0)
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-2 border-b border-b1 bg-[#080910]/95 px-2 backdrop-blur sm:gap-3 sm:px-4">
      <Link to="/app/maps" className="grid size-10 place-items-center rounded-lg text-t2 hover:bg-s2 hover:text-t1 md:hidden" aria-label="Haritalarıma dön">
        <ChevronLeft className="size-5" />
      </Link>
      <Link to="/app" className="hidden rounded-lg md:block" aria-label="Ana sayfa">
        <LogoMark size={28} />
      </Link>
      <nav aria-label="İçerik yolu" className="flex min-w-0 items-center gap-2 text-sm">
        <Link to="/app/maps" className="hidden text-t2 hover:text-t1 lg:inline">
          Haritalarım
        </Link>
        <ChevronRight className="hidden size-4 text-t3 lg:block" aria-hidden="true" />
        <h1 className="truncate font-semibold text-t1">{map.title}</h1>
      </nav>
      <VisibilityChip visibility={map.visibility} className="hidden xl:inline-flex" />
      <span className="hidden lg:block">{readOnly ? <span className="text-xs text-t3">Salt okunur</span> : <SaveIndicator status={status} onRetry={onRetrySave} />}</span>
      <div className="mx-auto hidden max-w-[460px] flex-1 md:block">
        <GraphSearch ref={searchRef} onJump={onJump} />
      </div>
      <div className="ml-auto flex items-center gap-1 md:ml-0">
        {readOnly ? (
          <Button variant="primary" size="sm" onClick={onDuplicate} loading={duplicating} aria-label="Kopyala ve düzenle">
            <Copy /> <span className="hidden sm:inline">Kopyala ve düzenle</span>
          </Button>
        ) : (
          <>
            <Tooltip content="Geri al (⌘Z)">
              <Button variant="ghost" size="icon" aria-label="Geri al" disabled={!canUndo} onClick={() => useEditorStore.getState().undo()}>
                <Undo2 />
              </Button>
            </Tooltip>
            <Tooltip content="Yinele (⇧⌘Z)">
              <Button variant="ghost" size="icon" aria-label="Yinele" disabled={!canRedo} onClick={() => useEditorStore.getState().redo()}>
                <Redo2 />
              </Button>
            </Tooltip>
          </>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Harita işlemleri">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onExport}>
              <Download /> JSON olarak dışa aktar
            </DropdownMenuItem>
            {readOnly ? null : (
              <>
                <DropdownMenuItem onSelect={onImport}>
                  <Upload /> JSON içe aktar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onReload}>
                  <RefreshCw /> Kayıtlı sürümü yeniden yükle
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        {readOnly ? null : map.visibility === 'public' ? (
          <span className="hidden items-center gap-1.5 px-2 text-xs font-medium text-moss sm:flex">
            <Globe className="size-3.5" aria-hidden="true" /> Yayında
          </span>
        ) : (
          <Button variant="primary" size="sm" className="hidden sm:inline-flex" onClick={onPublish} loading={publishing}>
            <Globe /> Yayınla
          </Button>
        )}
      </div>
    </header>
  )
}
