import { useQuery } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { authService } from '@/services/auth.service'
import { mapsService } from '@/services/maps.service'

export function useUserProfile(username: string | undefined) {
  return useQuery({
    queryKey: qk.user(username ?? ''),
    enabled: Boolean(username),
    queryFn: async () => {
      const user = await authService.getUserByUsername(username as string)
      if (!user) throw new Error('Bu kullanıcı bulunamadı.')
      const maps = (await mapsService.listPublic({ sort: 'updated' })).filter((m) => m.ownerId === user.id)
      return { user, maps }
    },
  })
}
