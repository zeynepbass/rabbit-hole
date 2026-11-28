import { LogOut, Settings, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Avatar } from '@/components/atoms/Avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { cn } from '@/lib/utils'

export function UserMenu({ compact = false }: { compact?: boolean }) {
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  if (!user) return null
  const signOut = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success('Çıkış yaptın. Yine bekleriz.')
        void navigate('/')
      },
    })
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn('flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-s2', compact && 'w-auto justify-center')}
        aria-label={`Hesap menüsü: ${user.name}`}
      >
        <Avatar name={user.name} src={user.avatarUrl} size={36} />
        {compact ? null : (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-t3">@{user.username}</span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={compact ? 'right' : 'top'} align="start">
        <DropdownMenuItem onSelect={() => void navigate('/app/profile')}>
          <UserRound /> Profilim
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void navigate('/app/profile/edit')}>
          <Settings /> Profili düzenle
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem danger onSelect={signOut}>
          <LogOut /> Çıkış yap
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
