import { DropdownMenu as Menu } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger
export const DropdownMenuGroup = Menu.Group
export const DropdownMenuRadioGroup = Menu.RadioGroup

export const menuSurface = 'z-30 min-w-[236px] rounded-xl border border-b2 bg-s2 p-1.5 shadow-sh3 data-[state=open]:animate-[rise_140ms_ease-out]'
export const menuItem =
  'flex h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 text-[13.5px] text-t1 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-s3 [&_svg]:size-4 [&_svg]:text-t3'

export function DropdownMenuContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content sideOffset={sideOffset} className={cn(menuSurface, className)} {...props} />
    </Menu.Portal>
  )
}

export function DropdownMenuItem({ className, danger, ...props }: ComponentProps<typeof Menu.Item> & { danger?: boolean }) {
  return <Menu.Item className={cn(menuItem, danger && 'text-danger-text [&_svg]:text-danger-text', className)} {...props} />
}

export function DropdownMenuRadioItem({ className, children, ...props }: ComponentProps<typeof Menu.RadioItem>) {
  return (
    <Menu.RadioItem className={cn(menuItem, 'data-[state=checked]:text-cyan', className)} {...props}>
      {children}
    </Menu.RadioItem>
  )
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator className={cn('mx-1 my-[5px] h-px bg-b1', className)} {...props} />
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof Menu.Label>) {
  return <Menu.Label className={cn('eyebrow px-2.5 pt-1.5 pb-1', className)} {...props} />
}
