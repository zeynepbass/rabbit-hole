import { useState } from 'react'
import { Outlet } from 'react-router'
import { useHotkey } from '@/hooks/useHotkey'
import { AppSidebar } from './AppSidebar'
import { CommandPalette } from './CommandPalette'
import { IconRail } from './IconRail'
import { MobileTabBar } from './MobileTabBar'

export function AppLayout() {
  const [searchOpen, setSearchOpen] = useState(false)
  useHotkey(
    (e) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k',
    (e) => {
      e.preventDefault()
      setSearchOpen((o) => !o)
    },
  )
  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-lg bg-cyan px-4 py-2 font-semibold text-on-cyan focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        İçeriğe geç
      </a>
      <AppSidebar onOpenSearch={() => setSearchOpen(true)} />
      <IconRail onOpenSearch={() => setSearchOpen(true)} />
      <main id="main" className="min-w-0 flex-1 pb-24 md:pb-0">
        <Outlet context={{ openSearch: () => setSearchOpen(true) }} />
      </main>
      <MobileTabBar />
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
