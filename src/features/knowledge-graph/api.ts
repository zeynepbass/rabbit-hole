import { useQuery } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { graphService } from '@/services/graph.service'

export function useGraph(mapId: string | undefined) {
  return useQuery({ queryKey: qk.graph(mapId ?? ''), queryFn: () => graphService.load(mapId as string), enabled: Boolean(mapId), staleTime: Infinity, gcTime: 0 })
}
