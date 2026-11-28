import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { discoveryService } from '@/services/discovery.service'

export function useDiscoveryHistory() {
  return useQuery({ queryKey: qk.discovery.history, queryFn: discoveryService.history })
}

export function useRecommendations(limit = 3) {
  return useQuery({ queryKey: [...qk.discovery.recommendations, limit], queryFn: () => discoveryService.recommendations(limit) })
}

export function useJourneys() {
  return useQuery({ queryKey: qk.discovery.journeys, queryFn: discoveryService.listJourneys })
}

export function useJourney(id: string | undefined) {
  return useQuery({ queryKey: qk.discovery.journey(id ?? ''), queryFn: () => discoveryService.getJourney(id as string), enabled: Boolean(id) })
}

function useInvalidateDiscovery() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['discovery'] })
}

export function useStartJourney() {
  const invalidate = useInvalidateDiscovery()
  return useMutation({ mutationFn: discoveryService.startJourney, onSuccess: invalidate })
}

export function useExtendJourney() {
  const invalidate = useInvalidateDiscovery()
  return useMutation({ mutationFn: ({ id, slug }: { id: string; slug: string }) => discoveryService.extendJourney(id, slug), onSuccess: invalidate })
}

export function useSetJourneyPosition() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, position }: { id: string; position: number }) => discoveryService.setJourneyPosition(id, position),
    onSuccess: (journey) => {
      qc.setQueryData(qk.discovery.journey(journey.id), journey)
      void qc.invalidateQueries({ queryKey: qk.discovery.journeys })
    },
  })
}

export function useDeleteJourney() {
  const invalidate = useInvalidateDiscovery()
  return useMutation({ mutationFn: (id: string) => discoveryService.deleteJourney(id), onSuccess: invalidate })
}

export function useVisitTopic() {
  const invalidate = useInvalidateDiscovery()
  return useMutation({ mutationFn: (slug: string) => discoveryService.visit(slug), onSuccess: invalidate })
}

export function useAddTopicToMap() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ mapId, slug, connectTo }: { mapId: string; slug: string; connectTo?: string }) => discoveryService.addTopicToMap(mapId, slug, connectTo),
    onSuccess: (_r, vars) => {
      void qc.invalidateQueries({ queryKey: ['discovery'] })
      void qc.invalidateQueries({ queryKey: ['maps'] })
      void qc.invalidateQueries({ queryKey: qk.graph(vars.mapId) })
    },
  })
}
