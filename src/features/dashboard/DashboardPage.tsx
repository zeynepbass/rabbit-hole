import { useCurrentUser } from '@/features/auth/api'

export function DashboardPage() {
  const { data: user } = useCurrentUser()
  return (
    <div className="px-6 py-10 md:px-12">
      <p className="eyebrow">Ana panel</p>
      <h1 className="h1 mt-2">Merhaba, {user?.name}.</h1>
    </div>
  )
}
