import { Link, useRouteError } from 'react-router'
import { buttonVariants } from '@/components/atoms/button-variants'
import { getErrorMessage } from '@/lib/errors'

export function NotFoundPage() {
  return (
    <main className="atmosphere grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <img src="/illustrations/error-state-lost-signal.svg" alt="" className="mx-auto mb-6 h-40" />
        <p className="eyebrow mb-3">404 · Kayıp yörünge</p>
        <h1 className="h1">Bu tavşan deliği bir yere çıkmıyor.</h1>
        <p className="mx-auto mt-3 max-w-md text-t2">Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.</p>
        <Link to="/" className={buttonVariants({ variant: 'primary', className: 'mt-8' })}>
          Ana sayfaya dön
        </Link>
      </div>
    </main>
  )
}

export function RouteErrorPage() {
  const error = useRouteError()
  return (
    <main role="alert" className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="eyebrow mb-3">Beklenmeyen hata</p>
        <h1 className="h2">Bir şeyler ters gitti.</h1>
        <p className="mx-auto mt-3 max-w-md text-t2">{getErrorMessage(error)}</p>
        <div className="mt-8 flex justify-center gap-2">
          <button type="button" onClick={() => window.location.reload()} className={buttonVariants({ variant: 'primary' })}>
            Sayfayı yenile
          </button>
          <Link to="/app" className={buttonVariants({ variant: 'secondary' })}>
            Ana sayfa
          </Link>
        </div>
      </div>
    </main>
  )
}
