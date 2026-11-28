import { zodResolver } from '@hookform/resolvers/zod'
import { AtSign, Mail, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { getErrorMessage } from '@/lib/errors'
import { AuthError, authService } from '@/services/auth.service'
import { useRegister } from './api'
import { AuthLayout } from './components/AuthLayout'
import { PasswordInput } from './components/PasswordInput'
import { PasswordStrength } from './components/PasswordStrength'
import { registerSchema, type RegisterValues } from './schemas'

type Availability = { username: string; available: boolean } | null

export function RegisterPage() {
  const navigate = useNavigate()
  const register = useRegister()
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', username: '', email: '', password: '', terms: false as unknown as true },
  })
  const { errors } = form.formState
  const [username, password] = useWatch({ control: form.control, name: ['username', 'password'] })
  const [availability, setAvailability] = useState<Availability>(null)

  useEffect(() => {
    const name = username.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,24}$/.test(name)) return
    let cancelled = false
    const t = setTimeout(() => {
      void authService.isUsernameAvailable(name).then((available) => {
        if (!cancelled) setAvailability({ username: name, available })
      })
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [username])

  const current = availability?.username === username.trim().toLowerCase() ? availability : null
  const usernameError = errors.username?.message ?? (current && !current.available ? 'Bu kullanıcı adı alınmış.' : undefined)

  const onSubmit = form.handleSubmit((values) =>
    register.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Hoş geldin ${user.name.split(' ')[0]}! İlk haritanı oluşturmaya hazırsın.`)
        void navigate('/app', { replace: true })
      },
      onError: (error) => {
        if (error instanceof AuthError && error.field) form.setError(error.field, { message: error.message })
        else form.setError('root', { message: getErrorMessage(error) })
      },
    }),
  )

  return (
    <AuthLayout
      eyebrow="Kayıt ol"
      title={
        <>
          Merakının <em className="text-ember">haritasını</em> çıkar.
        </>
      }
      description="Ücretsiz bir hesapla kendi bilgi evrenini oluşturmaya başla."
      footer={
        <>
          Zaten hesabın var mı?{' '}
          <Link to="/login" className="font-semibold text-cyan hover:underline">
            Giriş yap
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {errors.root?.message ? (
          <p role="alert" className="rounded-r2 border border-danger/30 bg-danger/12 px-3.5 py-2.5 text-sm text-danger-text">
            {errors.root.message}
          </p>
        ) : null}
        <FormField label="Ad soyad" error={errors.name?.message}>
          <Input autoComplete="name" icon={<UserRound />} placeholder="Ada Lovelace" {...form.register('name')} />
        </FormField>
        <FormField label="Kullanıcı adı" error={usernameError} success={current?.available && !errors.username ? 'Kullanıcı adı müsait' : undefined}>
          <Input autoComplete="username" icon={<AtSign />} placeholder="ada_l" {...form.register('username')} />
        </FormField>
        <FormField label="E-posta" error={errors.email?.message}>
          <Input type="email" autoComplete="email" icon={<Mail />} placeholder="sen@ornek.com" {...form.register('email')} />
        </FormField>
        <FormField label="Şifre" error={errors.password?.message}>
          <PasswordInput autoComplete="new-password" placeholder="En az 8 karakter" {...form.register('password')} />
        </FormField>
        <PasswordStrength value={password} showRules />
        <div>
          <label className="flex items-start gap-2.5 text-sm text-t2">
            <input type="checkbox" className="mt-0.5 size-[18px] rounded-[5px] accent-cyan" aria-invalid={errors.terms ? true : undefined} {...form.register('terms')} />
            Kullanım koşullarını ve verilerimin yalnızca bu tarayıcıda saklanacağını kabul ediyorum.
          </label>
          {errors.terms?.message ? (
            <p role="alert" className="mt-1.5 text-[12.5px] text-danger-text">
              {errors.terms.message}
            </p>
          ) : null}
        </div>
        <Button type="submit" variant="primary" size="lg" loading={register.isPending} disabled={current?.available === false}>
          {register.isPending ? 'Hesap oluşturuluyor' : 'Hesap oluştur'}
        </Button>
      </form>
    </AuthLayout>
  )
}
