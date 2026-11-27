import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const fieldBase =
  'w-full rounded-r2 border border-b2 bg-deep text-sm text-t1 placeholder:text-t3 transition-[border-color,box-shadow] duration-150 focus:border-cyan focus:shadow-[0_0_0_4px_rgba(92,225,230,.12)] focus:outline-none aria-invalid:border-danger aria-invalid:shadow-[0_0_0_4px_rgba(240,113,107,.1)] disabled:opacity-50'

interface InputProps extends ComponentProps<'input'> {
  icon?: ReactNode
  trailing?: ReactNode
}

export function Input({ className, icon, trailing, ...props }: InputProps) {
  if (!icon && !trailing) return <input className={cn(fieldBase, 'h-11 px-3.5', className)} {...props} />
  return (
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-t3 [&_svg]:size-[17px]">{icon}</span>
      ) : null}
      <input className={cn(fieldBase, 'h-11 px-3.5', icon && 'pl-10', trailing && 'pr-11', className)} {...props} />
      {trailing ? <span className="absolute top-1/2 right-2 -translate-y-1/2">{trailing}</span> : null}
    </div>
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(fieldBase, 'min-h-24 resize-y px-3.5 py-2.5 leading-relaxed', className)} {...props} />
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select className={cn(fieldBase, 'h-11 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat px-3.5 pr-9', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23A9ACC4' stroke-width='1.6'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E\")" }} {...props}>
      {children}
    </select>
  )
}

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('text-[13px] font-medium text-t2', className)} {...props} />
}
