import { Copy, ExternalLink, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { formatDate, relativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { KnowledgeMap } from '@/types/domain'
import { MapCover } from './MapCover'
import { VisibilityChip } from './VisibilityChip'

export interface MapCardActions {
  onEdit?: (map: KnowledgeMap) => void
  onDuplicate?: (map: KnowledgeMap) => void
  onDelete?: (map: KnowledgeMap) => void
}

interface MapCardProps extends MapCardActions {
  map: KnowledgeMap
  layout?: 'grid' | 'list'
  showMeta?: boolean
}

function ActionsMenu({ map, onEdit, onDuplicate, onDelete }: MapCardActions & { map: KnowledgeMap }) {
  if (!onEdit && !onDuplicate && !onDelete) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative z-10 grid size-8 place-items-center rounded-lg border border-b2 bg-s2/90 text-t2 backdrop-blur hover:text-t1" aria-label={`${map.title} için işlemler`}>
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link to={`/app/maps/${map.id}`}>
            <ExternalLink /> Editörde aç
          </Link>
        </DropdownMenuItem>
        {onEdit ? (
          <DropdownMenuItem onSelect={() => onEdit(map)}>
            <Pencil /> Bilgileri düzenle
          </DropdownMenuItem>
        ) : null}
        {onDuplicate ? (
          <DropdownMenuItem onSelect={() => onDuplicate(map)}>
            <Copy /> Kopyasını oluştur
          </DropdownMenuItem>
        ) : null}
        {onDelete ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem danger onSelect={() => onDelete(map)}>
              <Trash2 /> Sil
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const MapCard = memo(function MapCard({ map, layout = 'grid', showMeta = true, ...actions }: MapCardProps) {
  const counts = `${map.nodeCount} düğüm · ${map.edgeCount} bağlantı`
  if (layout === 'list') {
    return (
      <article className="group relative flex items-center gap-4 rounded-r3 border border-b1 bg-s1 p-3 transition-colors hover:border-b3">
        <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg">
          <MapCover cover={map.cover} title={map.title} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold">
            <Link to={`/app/maps/${map.id}`} className="after:absolute after:inset-0 focus-visible:shadow-none">
              {map.title}
            </Link>
          </h3>
          <p className="truncate text-sm text-t2">{map.description || 'Açıklama yok'}</p>
        </div>
        <span className="hidden font-mono text-xs text-t3 md:block">{counts}</span>
        <span className="hidden w-28 text-right text-xs text-t3 lg:block">{relativeTime(map.updatedAt)}</span>
        <VisibilityChip visibility={map.visibility} className="hidden sm:inline-flex" />
        <ActionsMenu map={map} {...actions} />
      </article>
    )
  }
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-r3 border border-b1 bg-s1 shadow-sh2 transition-[border-color,transform] duration-200 ease-rh hover:-translate-y-0.5 hover:border-b3">
      <div className="relative aspect-[1.75] overflow-hidden">
        <MapCover cover={map.cover} title={map.title} className="transition-transform duration-500 ease-rh group-hover:scale-[1.03]" />
        <VisibilityChip visibility={map.visibility} className="absolute top-3 left-3 bg-void/70 backdrop-blur" />
        <div className="absolute top-3 right-3 opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <ActionsMenu map={map} {...actions} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[17px] font-semibold">
          <Link to={`/app/maps/${map.id}`} className="after:absolute after:inset-0 focus-visible:shadow-none">
            {map.title}
          </Link>
        </h3>
        {showMeta ? <p className="mt-1 line-clamp-2 text-sm text-t2">{map.description}</p> : null}
        <div className={cn('mt-auto flex items-center justify-between gap-2 pt-3 text-[13px] text-t3')}>
          <span>{counts}</span>
          <span title={`Oluşturuldu: ${formatDate(map.createdAt)}`}>{relativeTime(map.updatedAt)}</span>
        </div>
      </div>
    </article>
  )
})
