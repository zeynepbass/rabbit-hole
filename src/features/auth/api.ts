import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from '@/lib/query-keys'
import { authService, type RegisterInput } from '@/services/auth.service'

export function useCurrentUser() {
  return useQuery({ queryKey: qk.me, queryFn: authService.getCurrentUser, staleTime: Infinity })
}

export function useLogin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => authService.login(email, password),
    onSuccess: (user) => {
      qc.clear()
      qc.setQueryData(qk.me, user)
    },
  })
}

export function useRegister() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: RegisterInput) => authService.register(input),
    onSuccess: (user) => {
      qc.clear()
      qc.setQueryData(qk.me, user)
    },
  })
}

export function useLogout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      qc.clear()
      qc.setQueryData(qk.me, null)
    },
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: authService.updateProfile,
    onSuccess: (user) => {
      qc.setQueryData(qk.me, user)
      void qc.invalidateQueries({ queryKey: ['user'] })
    },
  })
}
