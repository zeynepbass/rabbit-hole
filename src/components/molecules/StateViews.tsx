import { RotateCw, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  title: string
  description?: ReactNode
  illustration?: 'first-node' | 'no-results'
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, illustration = 'no-results', action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      <img
        src={illustration === 'first-node' ? '/illustrations/empty-state-first-node.svg' : '/illustrations/empty-state-no-results.svg'}
        alt=""
        className="mb-5 h-32 w-auto opacity-90"
        loading="lazy"
      />
      <h3 className="h3">{title}</h3>
      {description ? <p className="mt-2 max-w-sm text-sm text-t2">{description}</p> : null}
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  error?: unknown
  onRetry?: () => void
  className?: string
}

export function ErrorState({ title = 'Sinyal kayboldu', error, onRetry, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      <span className="mb-4 grid size-12 place-items-center rounded-xl border border-danger/30 bg-danger/12 text-danger-text">
        <WifiOff className="size-5" aria-hidden="true" />
      </span>
      <h3 className="h3">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-t2">{getErrorMessage(error)}</p>
      <p className="mt-1 text-xs text-t3">Değişikliklerin bu cihazda güvende.</p>
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Tekrar dene
        </Button>
      ) : null}
    </div>
  )
}
