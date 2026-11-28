import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { mapsService, type MapInput, type PublicMapQuery, type StarterOptions } from '@/services/maps.service'

export function useMyMaps() {
  return useQuery({ queryKey: qk.maps.mine, queryFn: mapsService.listMine })
}

export function usePublicMaps(query: PublicMapQuery) {
  return useQuery({ queryKey: qk.maps.public(query), queryFn: () => mapsService.listPublic(query), placeholderData: (prev) => prev })
}

export function useMap(id: string | undefined) {
  return useQuery({ queryKey: qk.maps.detail(id ?? ''), queryFn: () => mapsService.get(id as string), enabled: Boolean(id) })
}

function useInvalidateMaps() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['maps'] })
}

export function useCreateMap() {
  const invalidate = useInvalidateMaps()
  return useMutation({ mutationFn: ({ input, options }: { input: MapInput; options?: StarterOptions }) => mapsService.create(input, options), onSuccess: invalidate })
}

export function useUpdateMap() {
  const invalidate = useInvalidateMaps()
  return useMutation({ mutationFn: ({ id, patch }: { id: string; patch: Partial<MapInput> }) => mapsService.update(id, patch), onSuccess: invalidate })
}

export function useDeleteMap() {
  const invalidate = useInvalidateMaps()
  return useMutation({ mutationFn: (id: string) => mapsService.remove(id), onSuccess: invalidate })
}

export function useDuplicateMap() {
  const invalidate = useInvalidateMaps()
  return useMutation({ mutationFn: (id: string) => mapsService.duplicate(id), onSuccess: invalidate })
}
