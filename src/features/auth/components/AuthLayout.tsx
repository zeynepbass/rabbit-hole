import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/atoms/Logo'

interface AuthLayoutProps {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ eyebrow, title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-b1 bg-void lg:block" aria-hidden="true">
        <img src="/images/bg-nebula-indigo.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-60" />
        <img src="/illustrations/knowledge-universe-psikoloji.svg" alt="" className="absolute inset-0 m-auto w-[88%] max-w-[760px]" />
        <div className="absolute inset-x-12 bottom-12">
          <p className="font-serif text-[28px] leading-snug italic">“Her merak bir düğüm, her soru bir yörünge.”</p>
          <p className="mt-3 font-mono text-xs tracking-widest text-t3 uppercase">Psikoloji · 23 düğüm · 28 bağlantı</p>
        </div>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <Link to="/" className="self-start rounded-lg" aria-label="RABBIT HOLE açılış sayfası">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <p className="eyebrow mb-3">{eyebrow}</p>
          <h1 className="h2">{title}</h1>
          {description ? <p className="mt-3 text-[15px] text-t2">{description}</p> : null}
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8 text-center text-sm text-t2">{footer}</div> : null}
        </div>
        <p className="mx-auto max-w-[420px] text-center text-xs text-t3">
          Bu bir prototiptir: hesaplar yalnızca bu tarayıcıda (localStorage) saklanır, gerçek bir sunucuya gönderilmez.
        </p>
      </main>
    </div>
  )
}
