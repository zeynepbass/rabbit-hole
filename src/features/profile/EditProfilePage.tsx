import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, AtSign, Globe, ImagePlus, MapPin, Trash2, UserRound } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { Input, Textarea } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { PageLoader } from '@/components/molecules/PageLoader'
import { useCurrentUser, useUpdateProfile } from '@/features/auth/api'
import { getErrorMessage } from '@/lib/errors'
import { AuthError } from '@/services/auth.service'
import type { User } from '@/types/domain'
import { resizeAvatar, validateAvatar } from './avatar'
import { profileSchema, type ProfileValues } from './schema'

function EditForm({ user }: { user: User }) {
  const navigate = useNavigate()
  const update = useUpdateProfile()
  const fileRef = useRef<HTMLInputElement>(null)
  const [avatar, setAvatar] = useState<string | null>(user.avatarUrl)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: { name: user.name, username: user.username, bio: user.bio, location: user.location, website: user.website },
  })
  const { errors, isDirty } = form.formState
  const [bio, name] = useWatch({ control: form.control, name: ['bio', 'name'] })

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateAvatar(file)
    if (problem) return setAvatarError(problem)
    try {
      setAvatar(await resizeAvatar(file))
      setAvatarError(null)
    } catch (err) {
      setAvatarError(getErrorMessage(err))
    }
  }

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(
      { ...values, avatarUrl: avatar },
      {
        onSuccess: () => {
          toast.success('Profilin güncellendi.')
          void navigate('/app/profile')
        },
        onError: (error) => {
          if (error instanceof AuthError && error.field === 'username') form.setError('username', { message: error.message })
          else toast.error(getErrorMessage(error))
        },
      },
    ),
  )

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
      <fieldset className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
        <legend className="eyebrow mb-4">Profil görseli</legend>
        <Avatar name={name || user.name} src={avatar} size={132} />
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => fileRef.current?.click()}>
            <ImagePlus /> Görsel yükle
          </Button>
          {avatar ? (
            <Button variant="ghost" onClick={() => setAvatar(null)}>
              <Trash2 /> Kaldır
            </Button>
          ) : null}
        </div>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void onFile(e)} aria-label="Profil görseli seç" tabIndex={-1} />
        {avatarError ? (
          <p role="alert" className="text-[12.5px] text-danger-text">
            {avatarError}
          </p>
        ) : (
          <p className="text-xs text-t3">PNG, JPEG ya da WebP · en fazla 2 MB. Görsel yoksa takımyıldız avatarın kullanılır.</p>
        )}
      </fieldset>
      <div className="flex max-w-xl flex-col gap-5">
        <FormField label="Ad soyad" error={errors.name?.message}>
          <Input icon={<UserRound />} autoComplete="name" {...form.register('name')} />
        </FormField>
        <FormField label="Kullanıcı adı" error={errors.username?.message}>
          <Input icon={<AtSign />} autoComplete="username" {...form.register('username')} />
        </FormField>
        <FormField label="Biyografi" error={errors.bio?.message} labelAside={<span className="font-mono text-xs text-t3">{bio.length}/280</span>}>
          <Textarea rows={4} placeholder="Neyi merak ediyorsun?" {...form.register('bio')} />
        </FormField>
        <FormField label="Konum" error={errors.location?.message}>
          <Input icon={<MapPin />} placeholder="Ör. İstanbul" {...form.register('location')} />
        </FormField>
        <FormField label="Web sitesi" error={errors.website?.message}>
          <Input icon={<Globe />} type="url" placeholder="https://" {...form.register('website')} />
        </FormField>
        <div className="flex gap-2 pt-2">
          <Link to="/app/profile" className={buttonVariants({ variant: 'ghost' })}>
            Vazgeç
          </Link>
          <Button type="submit" variant="primary" loading={update.isPending} disabled={!isDirty && avatar === user.avatarUrl}>
            Kaydet
          </Button>
        </div>
      </div>
    </form>
  )
}

export function EditProfilePage() {
  const { data: user } = useCurrentUser()
  if (!user) return <PageLoader />
  return (
    <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
      <Link to="/app/profile" className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-3' })}>
        <ArrowLeft /> Profil
      </Link>
      <h1 className="h1 mt-4">Profili düzenle</h1>
      <p className="mt-2 text-t2">Bu bilgiler herkese açık profilinde görünür.</p>
      <EditForm user={user} />
    </div>
  )
}
