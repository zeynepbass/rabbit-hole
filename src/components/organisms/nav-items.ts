import { Compass, Home, Library, Route, Waypoints, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/app', label: 'Ana sayfa', icon: Home, end: true },
  { to: '/app/explore', label: 'Keşfet', icon: Compass },
  { to: '/app/maps', label: 'Haritalarım', icon: Waypoints },
  { to: '/app/journeys', label: 'Yolculuklar', icon: Route },
  { to: '/app/topics', label: 'Konular', icon: Library },
]
