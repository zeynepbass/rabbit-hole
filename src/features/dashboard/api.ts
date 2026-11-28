import { useQuery } from '@tanstack/react-query'
import { statsService } from '@/services/stats.service'

export function useUniverseSummary() {
  return useQuery({ queryKey: ['maps', 'summary'], queryFn: () => statsService.summary() })
}
