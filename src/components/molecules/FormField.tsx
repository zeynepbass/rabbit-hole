import { CircleAlert, CircleCheck } from 'lucide-react'
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import { Label } from '@/components/atoms/Input'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label: string
  error?: string
  success?: string
  hint?: ReactNode
  className?: string
  labelAside?: ReactNode
  children: ReactElement<Record<string, unknown>>
}

export function FormField({ label, error, success, hint, className, labelAside, children }: FormFieldProps) {
  const id = useId()
  const messageId = `${id}-msg`
  const describedBy = error || success || hint ? messageId : undefined
  const control = isValidElement(children)
    ? cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })
    : children
  return (
    <div className={cn('flex flex-col gap-[7px]', className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      {control}
      {error ? (
        <p id={messageId} role="alert" className="flex items-center gap-1.5 text-[12.5px] text-danger-text">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : success ? (
        <p id={messageId} className="flex items-center gap-1.5 text-[12.5px] text-moss">
          <CircleCheck className="size-3.5 shrink-0" aria-hidden="true" />
          {success}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-t3">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
