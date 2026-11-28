import { Star } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { Skeleton } from '@/components/atoms/Chip'
import { PageLoader } from '@/components/molecules/PageLoader'
import { ErrorState } from '@/components/molecules/StateViews'
import { useCurrentUser } from '@/features/auth/api'
import { useDiscoveryHistory } from '@/features/discovery/api'
import { DiscoveryTimeline } from '@/features/discovery/components/DiscoveryTimeline'
import { useMyMaps } from '@/features/knowledge-maps/api'
import { MapCard } from '@/features/knowledge-maps/components/MapCard'
import { useTopics } from '@/features/topics/api'
import type { KnowledgeMap } from '@/types/domain'
import { useUserProfile } from './api'
import { ProfileHeader } from './components/ProfileHeader'

function MapsSection({ title, maps, empty }: { title: string; maps: KnowledgeMap[]; empty: string }) {
  return (
    <section aria-label={title} className="mt-12">
      <h2 className="h2 mb-5">{title}</h2>
      {maps.length === 0 ? (
        <p className="text-sm text-t3">{empty}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {maps.map((m) => (
            <li key={m.id}>
              <MapCard map={m} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ProfilePage() {
  const { data: user } = useCurrentUser()
  const maps = useMyMaps()
  const history = useDiscoveryHistory()
  const { data: topics } = useTopics()
  const published = useMemo(() => (maps.data ?? []).filter((m) => m.visibility === 'public'), [maps.data])
  const meaningful = useMemo(() => (history.data ?? []).filter((e) => e.detail !== 'etkinlik'), [history.data])
  if (!user) return <PageLoader />
  const favorites = (topics ?? []).filter((t) => t.favorite)
  const nodes = (maps.data ?? []).reduce((s, m) => s + m.nodeCount, 0)

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <ProfileHeader
        user={user}
        isMe
        stats={[
          { label: 'Harita', value: maps.data?.length ?? 0 },
          { label: 'Yayında', value: published.length },
          { label: 'Düğüm', value: nodes },
          { label: 'Keşif', value: meaningful.length },
        ]}
      />
      {maps.isPending ? <Skeleton className="mt-12 h-64" /> : maps.isError ? <ErrorState error={maps.error} onRetry={() => void maps.refetch()} /> : <MapsSection title="Yayınlanan haritalar" maps={published} empty="Henüz yayınlanmış bir haritan yok. Editördeki “Yayınla” ile paylaşabilirsin." />}
      <div className="mt-12 grid grid-cols-1 gap-12 xl:grid-cols-[1fr_380px]">
        <section aria-labelledby="history-h">
          <h2 id="history-h" className="h2 mb-5">
            Keşif geçmişi
          </h2>
          {history.isPending ? <Skeleton className="h-64" /> : <DiscoveryTimeline events={meaningful.slice(0, 8)} />}
          {meaningful.length > 8 ? (
            <Link to="/app/journeys" className="mt-5 inline-block text-sm text-cyan hover:underline">
              Tüm geçmişi gör ({meaningful.length})
            </Link>
          ) : null}
        </section>
        <section aria-labelledby="fav-h">
          <h2 id="fav-h" className="h2 mb-5">
            Favori keşifler
          </h2>
          {favorites.length === 0 ? (
            <p className="text-sm text-t3">Konular sayfasından favori ekleyebilirsin.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {favorites.map((t) => (
                <li key={t.id}>
                  <Link to={`/app/topics/${t.id}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-b1 bg-s2 px-3.5 text-sm text-t2 hover:text-t1">
                    <Star className="size-3.5 text-ember" aria-hidden="true" /> {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export function UserProfilePage() {
  const { username } = useParams()
  const { data: me } = useCurrentUser()
  const { data, isPending, isError, error, refetch } = useUserProfile(username)
  if (isPending) return <PageLoader />
  if (isError) return <ErrorState title="Profil bulunamadı" error={error} onRetry={() => void refetch()} />
  const likes = data.maps.reduce((s, m) => s + m.likes, 0)
  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
      <ProfileHeader
        user={data.user}
        isMe={me?.id === data.user.id}
        stats={[
          { label: 'Yayında', value: data.maps.length },
          { label: 'Düğüm', value: data.maps.reduce((s, m) => s + m.nodeCount, 0) },
          { label: 'Beğeni', value: likes },
        ]}
      />
      <MapsSection title="Yayınlanan haritalar" maps={data.maps} empty="Bu yaratıcının henüz yayınlanmış haritası yok." />
    </div>
  )
}
