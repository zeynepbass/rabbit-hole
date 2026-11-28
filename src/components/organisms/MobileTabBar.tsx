import { Compass, Home, Plus, UserRound, Waypoints } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { cn } from '@/lib/utils'

const TABS = [
  { to: '/app', label: 'Ana sayfa', icon: Home, end: true },
  { to: '/app/explore', label: 'Keşfet', icon: Compass },
  { to: '/app/maps', label: 'Haritalar', icon: Waypoints },
  { to: '/app/profile', label: 'Profil', icon: UserRound },
]

export function MobileTabBar() {
  const tab = ({ to, label, icon: Icon, end }: (typeof TABS)[number]) => (
    <li key={to} className="flex-1">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => cn('flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-t3', isActive && 'text-cyan')}
      >
        <Icon className="size-5" aria-hidden="true" />
        {label}
      </NavLink>
    </li>
  )
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-b1 bg-[#090B14]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="flex items-center px-2">
        {TABS.slice(0, 2).map(tab)}
        <li className="flex flex-1 justify-center">
          <Link to="/app/maps?new=1" aria-label="Yeni harita oluştur" className="-mt-5 grid size-13 place-items-center rounded-2xl bg-ember text-on-ember shadow-glow-e">
            <Plus className="size-6" />
          </Link>
        </li>
        {TABS.slice(2).map(tab)}
      </ul>
    </nav>
  )
}
