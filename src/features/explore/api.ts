import { useQuery } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { authService } from '@/services/auth.service'

export function useCreators() {
  return useQuery({ queryKey: qk.creators, queryFn: authService.listCreators, staleTime: 60_000 })
}
