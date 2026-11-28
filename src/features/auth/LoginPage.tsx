import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { DEMO_CREDENTIALS } from '@/data/seed'
import { getErrorMessage } from '@/lib/errors'
import { useLogin } from './api'
import { safeNext } from './redirect'
import { AuthLayout } from './components/AuthLayout'
import { PasswordInput } from './components/PasswordInput'
import { loginSchema, type LoginValues } from './schemas'

export function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const login = useLogin()
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', remember: true } })
  const { errors } = form.formState

  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Tekrar hoş geldin, ${user.name.split(' ')[0]}.`)
        void navigate(safeNext(params.get('next')), { replace: true })
      },
      onError: (error) => form.setError('root', { message: getErrorMessage(error) }),
    }),
  )

  const fillDemo = () => {
    form.setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true })
    form.setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true })
  }

  return (
    <AuthLayout
      eyebrow="Giriş yap"
      title={
        <>
          Kaldığın yerden <em className="text-cyan">devam et.</em>
        </>
      }
      description="Bilgi evrenin seni bekliyor."
      footer={
        <>
          Hesabın yok mu?{' '}
          <Link to="/register" className="font-semibold text-cyan hover:underline">
            Kayıt ol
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
        <FormField label="E-posta" error={errors.email?.message}>
          <Input type="email" autoComplete="email" icon={<Mail />} placeholder="sen@ornek.com" {...form.register('email')} />
        </FormField>
        <FormField
          label="Şifre"
          error={errors.password?.message}
          labelAside={
            <Link to="/forgot-password" className="text-xs font-medium text-cyan hover:underline">
              Şifremi unuttum
            </Link>
          }
        >
          <PasswordInput autoComplete="current-password" placeholder="••••••••" {...form.register('password')} />
        </FormField>
        <label className="flex items-center gap-2.5 text-sm text-t2">
          <input type="checkbox" className="size-[18px] rounded-[5px] accent-cyan" {...form.register('remember')} />
          Beni hatırla
        </label>
        <Button type="submit" variant="primary" size="lg" loading={login.isPending}>
          {login.isPending ? 'Giriş yapılıyor' : 'Giriş yap'}
        </Button>
        <div className="rounded-xl border border-dashed border-b2 bg-s1/60 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-t1">
            <Sparkles className="size-4 text-ember" aria-hidden="true" /> Demo hesabı
          </p>
          <p className="mt-1 text-t2">
            <span className="font-mono text-xs">{DEMO_CREDENTIALS.email}</span> · <span className="font-mono text-xs">{DEMO_CREDENTIALS.password}</span>
          </p>
          <Button variant="ghost" size="sm" className="mt-2 -ml-3 text-cyan" onClick={fillDemo}>
            Demo bilgileriyle doldur
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
