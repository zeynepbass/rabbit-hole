import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      duration={5000}
      closeButton
      toastOptions={{
        classNames: {
          toast: '!w-[340px] !rounded-xl !border !border-b2 !bg-s2 !text-t1 !shadow-sh3 !font-sans',
          description: '!text-t2',
          actionButton: '!bg-cyan !text-on-cyan !font-semibold',
          success: '[&_[data-icon]]:!text-moss',
          error: '[&_[data-icon]]:!text-danger',
        },
      }}
    />
  )
}
