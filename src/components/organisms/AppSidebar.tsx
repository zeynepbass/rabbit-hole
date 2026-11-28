import { Flame, Plus, Search } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Kbd } from '@/components/atoms/Chip'
import { Logo } from '@/components/atoms/Logo'
import { useDiscoveryHistory } from '@/features/discovery/api'
import { useMyMaps } from '@/features/knowledge-maps/api'
import { discoveryStreak } from '@/lib/streak'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './nav-items'
import { UserMenu } from './UserMenu'

const MAP_DOTS = ['bg-ember', 'bg-violet', 'bg-rose', 'bg-moss', 'bg-cyan']

export function AppSidebar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { data: maps } = useMyMaps()
  const { data: history } = useDiscoveryHistory()
  const streak = history ? discoveryStreak(history) : 0
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-b1 bg-[#090B14] px-4 pt-6 pb-4 lg:flex" aria-label="Kenar çubuğu">
      <Link to="/app" className="mb-6 rounded-lg px-2" aria-label="RABBIT HOLE ana sayfa">
        <Logo />
      </Link>
      <button
        type="button"
        onClick={onOpenSearch}
        className="mb-4 flex h-11 items-center gap-2.5 rounded-r2 border border-b2 bg-deep px-3 text-sm text-t3 transition-colors hover:border-b3"
      >
        <Search className="size-[17px]" aria-hidden="true" />
        <span className="flex-1 text-left">Ara</span>
        <Kbd>⌘K</Kbd>
      </button>
      <nav aria-label="Ana gezinme">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn('flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-t2 transition-colors hover:bg-s2 hover:text-t1', isActive && 'border border-b2 bg-s2 text-t1')
                }
              >
                <Icon className="size-[19px]" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8 flex items-center justify-between px-3">
        <span className="eyebrow">Son haritalar</span>
        <Link to="/app/maps?new=1" className="grid size-7 place-items-center rounded-md text-t3 hover:bg-s2 hover:text-t1" aria-label="Yeni harita oluştur">
          <Plus className="size-4" />
        </Link>
      </div>
      <ul className="mt-2 flex min-h-0 flex-col gap-0.5 overflow-y-auto scrollbar-thin">
        {(maps ?? []).slice(0, 5).map((m, i) => (
          <li key={m.id}>
            <Link to={`/app/maps/${m.id}`} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-t1 hover:bg-s2">
              <span className={cn('size-2 shrink-0 rounded-full', MAP_DOTS[i % MAP_DOTS.length])} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{m.title}</span>
              <span className="font-mono text-xs text-t3 tabular" aria-label={`${m.nodeCount} düğüm`}>
                {m.nodeCount}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-4">
        <div className="mb-3 rounded-xl border border-b1 bg-s1 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Flame className="size-4 text-ember" aria-hidden="true" />
            {streak > 0 ? `${streak} günlük keşif serisi` : 'Keşif serisi başlat'}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-t2">
            {streak > 0 ? 'Bugün bir bağlantı daha kur, seriyi sürdür.' : 'Bugün bir konu keşfet ya da bir bağlantı kur.'}
          </p>
        </div>
        <div className="border-t border-b1 pt-3">
          <UserMenu />
        </div>
      </div>
    </aside>
  )
}
