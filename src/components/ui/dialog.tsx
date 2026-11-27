import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

interface DialogContentProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  hideClose?: boolean
  variant?: 'modal' | 'sheet'
}

export function DialogContent({ className, children, title, description, icon, hideClose, variant = 'modal', ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-void/85 backdrop-blur-[2px] data-[state=open]:animate-[rise_180ms_ease-out]" />
      <DialogPrimitive.Content
        className={cn(
          'fixed z-40 flex max-h-[min(88dvh,760px)] flex-col border border-b2 bg-s1 shadow-sh3 focus:outline-none',
          variant === 'modal'
            ? 'top-1/2 left-1/2 w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[18px] p-6'
            : 'inset-x-0 bottom-0 rounded-t-[28px] p-5 pb-[max(20px,env(safe-area-inset-bottom))] md:top-1/2 md:bottom-auto md:left-1/2 md:w-[440px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[18px] md:p-6',
          'data-[state=open]:animate-rise',
          className,
        )}
        {...props}
      >
        {variant === 'sheet' ? <span aria-hidden="true" className="mx-auto -mt-1 mb-3 h-1 w-10 rounded-full bg-b3 md:hidden" /> : null}
        <div className="mb-4 flex items-start gap-3">
          {icon ? <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-b2 bg-s2 [&_svg]:size-5">{icon}</span> : null}
          <div className="min-w-0 flex-1">
            <DialogPrimitive.Title className="font-serif text-[22px] leading-tight font-medium">{title}</DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="mt-1.5 text-sm text-t2">{description}</DialogPrimitive.Description>
            ) : (
              <DialogPrimitive.Description className="sr-only">{typeof title === 'string' ? title : 'İletişim kutusu'}</DialogPrimitive.Description>
            )}
          </div>
          {hideClose ? null : (
            <DialogPrimitive.Close className="-mt-1 -mr-1 grid size-9 place-items-center rounded-[9px] text-t2 hover:bg-s2 hover:text-t1" aria-label="Kapat">
              <X className="size-[18px]" />
            </DialogPrimitive.Close>
          )}
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 scrollbar-thin">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />
}
