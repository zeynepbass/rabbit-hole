import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { topicsService, type TopicInput } from '@/services/topics.service'

export function useTopics() {
  return useQuery({ queryKey: qk.topics.all, queryFn: topicsService.list })
}

export function useTopic(id: string | undefined) {
  return useQuery({ queryKey: qk.topics.detail(id ?? ''), queryFn: () => topicsService.get(id as string), enabled: Boolean(id) })
}

function useInvalidateTopics() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: qk.topics.all })
}

export function useCreateTopic() {
  const invalidate = useInvalidateTopics()
  return useMutation({ mutationFn: (input: TopicInput) => topicsService.create(input), onSuccess: invalidate })
}

export function useUpdateTopic() {
  const invalidate = useInvalidateTopics()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<TopicInput> & { favorite?: boolean } }) => topicsService.update(id, patch),
    onSuccess: invalidate,
  })
}

export function useDeleteTopic() {
  const invalidate = useInvalidateTopics()
  return useMutation({ mutationFn: (id: string) => topicsService.remove(id), onSuccess: invalidate })
}

export function useLinkTopics() {
  const invalidate = useInvalidateTopics()
  return useMutation({
    mutationFn: ({ a, b, linked }: { a: string; b: string; linked: boolean }) => topicsService.setLink(a, b, linked),
    onSuccess: invalidate,
  })
}
