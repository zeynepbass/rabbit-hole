import { Plus, Search } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { LogoMark } from '@/components/atoms/Logo'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './nav-items'
import { UserMenu } from './UserMenu'

export function IconRail({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[76px] shrink-0 flex-col items-center gap-2 border-r border-b1 bg-[#090B14] py-5 md:flex lg:hidden" aria-label="Ana gezinme">
      <Link to="/app" aria-label="RABBIT HOLE ana sayfa" className="mb-4 rounded-lg">
        <LogoMark size={32} />
      </Link>
      <Tooltip content="Ara (⌘K)" side="right">
        <button type="button" onClick={onOpenSearch} aria-label="Ara" className="grid size-11 place-items-center rounded-xl text-t2 hover:bg-s2 hover:text-t1">
          <Search className="size-5" />
        </button>
      </Tooltip>
      <nav>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <Tooltip content={label} side="right">
                <NavLink
                  to={to}
                  end={end}
                  aria-label={label}
                  className={({ isActive }) => cn('grid size-11 place-items-center rounded-xl text-t2 hover:bg-s2 hover:text-t1', isActive && 'bg-cyan/12 text-cyan')}
                >
                  <Icon className="size-5" />
                </NavLink>
              </Tooltip>
            </li>
          ))}
        </ul>
      </nav>
      <Tooltip content="Yeni harita" side="right">
        <Link to="/app/maps?new=1" aria-label="Yeni harita" className="mt-2 grid size-11 place-items-center rounded-xl bg-ember text-on-ember">
          <Plus className="size-5" />
        </Link>
      </Tooltip>
      <div className="mt-auto">
        <UserMenu compact />
      </div>
    </aside>
  )
}
