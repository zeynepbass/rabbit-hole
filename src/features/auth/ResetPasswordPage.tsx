import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { FormField } from '@/components/molecules/FormField'
import { getErrorMessage } from '@/lib/errors'
import { authService } from '@/services/auth.service'
import { AuthLayout } from './components/AuthLayout'
import { PasswordInput } from './components/PasswordInput'
import { PasswordStrength } from './components/PasswordStrength'
import { resetSchema, type ResetValues } from './schemas'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const reset = useMutation({ mutationFn: (password: string) => authService.resetPassword(token, password) })
  const form = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirm: '' } })
  const password = useWatch({ control: form.control, name: 'password' })

  if (reset.isSuccess) {
    return (
      <AuthLayout eyebrow="Şifre sıfırlama" title="Şifren güncellendi.">
        <div role="status" className="flex items-start gap-3 rounded-xl border border-moss/30 bg-moss/10 p-4 text-sm text-t1">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-moss" aria-hidden="true" />
          Yeni şifrenle giriş yapabilirsin.
        </div>
        <Link to="/login" className={buttonVariants({ variant: 'primary', size: 'lg', className: 'mt-6 w-full' })}>
          Giriş yap
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout eyebrow="Şifre sıfırlama" title="Yeni bir şifre belirle." description="Güçlü bir şifre seç; evrenin güvende kalsın.">
      {!token ? (
        <p role="alert" className="text-sm text-danger-text">
          Sıfırlama bağlantısı eksik. <Link to="/forgot-password" className="font-semibold underline">Yeni bağlantı iste</Link>.
        </p>
      ) : (
        <form onSubmit={form.handleSubmit((v) => reset.mutate(v.password))} noValidate className="flex flex-col gap-5">
          {reset.isError ? (
            <p role="alert" className="rounded-r2 border border-danger/30 bg-danger/12 px-3.5 py-2.5 text-sm text-danger-text">
              {getErrorMessage(reset.error)}
            </p>
          ) : null}
          <FormField label="Yeni şifre" error={form.formState.errors.password?.message}>
            <PasswordInput autoComplete="new-password" {...form.register('password')} />
          </FormField>
          <PasswordStrength value={password} showRules />
          <FormField label="Yeni şifre (tekrar)" error={form.formState.errors.confirm?.message}>
            <PasswordInput autoComplete="new-password" {...form.register('confirm')} />
          </FormField>
          <Button type="submit" variant="primary" size="lg" loading={reset.isPending}>
            Şifreyi güncelle
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
