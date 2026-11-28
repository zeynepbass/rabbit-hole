import { Calendar, Globe, MapPin, Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Avatar } from '@/components/atoms/Avatar'
import { buttonVariants } from '@/components/atoms/button-variants'
import { Constellation } from '@/components/molecules/Constellation'
import { formatDate, formatNumber } from '@/lib/format'
import { hashString } from '@/lib/rng'
import type { User } from '@/types/domain'

interface Props {
  user: User
  isMe: boolean
  stats: { label: string; value: number }[]
  actions?: ReactNode
}

export function ProfileHeader({ user, isMe, stats, actions }: Props) {
  return (
    <header>
      <div className="relative h-44 overflow-hidden rounded-r4 border border-b1 sm:h-56">
        <Constellation seed={hashString(user.username)} density={1.6} className="size-full" tint="#1A1638" />
      </div>
      <div className="-mt-14 flex flex-wrap items-end gap-5 px-2 sm:px-6">
        <Avatar name={user.name} src={user.avatarUrl} size={118} className="ring-4 ring-void" />
        <div className="min-w-0 flex-1 pb-1">
          <h1 className="h2">{user.name}</h1>
          <p className="font-mono text-sm text-t3">@{user.username}</p>
        </div>
        <div className="flex gap-2 pb-1">
          {isMe ? (
            <Link to="/app/profile/edit" className={buttonVariants({ variant: 'secondary' })}>
              <Pencil /> Profili düzenle
            </Link>
          ) : null}
          {actions}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 px-2 sm:px-6 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="max-w-2xl text-[16px] leading-relaxed text-t2">{user.bio || (isMe ? 'Kendini birkaç kelimeyle anlat: neyi merak ediyorsun?' : 'Henüz bir biyografi yok.')}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-t3">
            {user.location ? (
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" /> {user.location}
              </li>
            ) : null}
            {user.website ? (
              <li className="flex items-center gap-1.5">
                <Globe className="size-4" aria-hidden="true" />
                <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">
                  {user.website.replace(/^https:\/\//, '')}
                </a>
              </li>
            ) : null}
            <li className="flex items-center gap-1.5">
              <Calendar className="size-4" aria-hidden="true" /> {formatDate(user.createdAt)} tarihinden beri
            </li>
          </ul>
        </div>
        <dl className="flex gap-8">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-t3">{s.label}</dt>
              <dd className="font-serif text-[30px] leading-tight tabular">{formatNumber(s.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  )
}
