import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, MailCheck, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { getErrorMessage } from '@/lib/errors'
import { authService } from '@/services/auth.service'
import { AuthLayout } from './components/AuthLayout'
import { forgotSchema, type ForgotValues } from './schemas'

export function ForgotPasswordPage() {
  const request = useMutation({ mutationFn: (email: string) => authService.requestPasswordReset(email) })
  const form = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })
  const back = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-cyan hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" /> Girişe dön
    </Link>
  )

  if (request.isSuccess) {
    const { email, demoToken } = request.data
    return (
      <AuthLayout eyebrow="Şifremi unuttum" title="E-postanı kontrol et." footer={back}>
        <div className="rounded-xl border border-b1 bg-s1 p-5" role="status">
          <MailCheck className="mb-3 size-7 text-moss" aria-hidden="true" />
          <p className="text-sm text-t2">
            <strong className="text-t1">{email}</strong> adresine kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı gönderilir.
          </p>
          <p className="mt-4 border-t border-b1 pt-4 text-xs text-t3">
            Prototip notu: Gerçek bir e-posta sunucusu yok. Hesap bu tarayıcıda kayıtlıysa sıfırlama bağlantısı aşağıda gösterilir.
          </p>
          {demoToken ? (
            <Link to={`/reset-password?token=${demoToken}`} className={buttonVariants({ variant: 'primary', className: 'mt-4 w-full' })}>
              Sıfırlama bağlantısını aç
            </Link>
          ) : null}
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout eyebrow="Şifremi unuttum" title="Yolunu mu kaybettin?" description="E-posta adresini yaz, sana bir sıfırlama bağlantısı hazırlayalım." footer={back}>
      <form onSubmit={form.handleSubmit((v) => request.mutate(v.email))} noValidate className="flex flex-col gap-5">
        {request.isError ? (
          <p role="alert" className="text-sm text-danger-text">
            {getErrorMessage(request.error)}
          </p>
        ) : null}
        <FormField label="E-posta" error={form.formState.errors.email?.message}>
          <Input type="email" autoComplete="email" icon={<Mail />} placeholder="sen@ornek.com" {...form.register('email')} />
        </FormField>
        <Button type="submit" variant="primary" size="lg" loading={request.isPending}>
          Bağlantı gönder
        </Button>
      </form>
    </AuthLayout>
  )
}
