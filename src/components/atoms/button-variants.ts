import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap border font-semibold transition-[background,box-shadow,transform,color,border-color] duration-150 ease-rh active:translate-y-px disabled:pointer-events-none disabled:border-transparent disabled:bg-s3 disabled:text-t4 disabled:shadow-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'border-transparent bg-cyan text-on-cyan shadow-[0_0_0_1px_rgba(92,225,230,.5),0_8px_24px_-8px_rgba(92,225,230,.55)] hover:bg-cyan-hover active:bg-cyan-d active:shadow-none',
        warm: 'border-transparent bg-ember text-on-ember shadow-glow-e hover:brightness-110 active:brightness-95',
        secondary: 'border-b2 bg-s2 text-t1 shadow-sh1 hover:border-b3 hover:bg-s3',
        ghost: 'border-transparent bg-transparent text-t2 hover:bg-s2 hover:text-t1',
        danger: 'border-danger/30 bg-danger/12 text-danger-text hover:bg-danger/20',
        'danger-solid': 'border-transparent bg-[#E5625C] text-white hover:bg-danger',
      },
      size: {
        sm: 'h-8 rounded-lg px-3 text-[13px]',
        md: 'h-10 rounded-r2 px-4 text-sm',
        lg: 'h-13 rounded-xl px-6 text-[15px]',
        icon: 'size-9 rounded-[9px] p-0 [&_svg]:size-[18px]',
        'icon-sm': 'size-8 rounded-lg p-0',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)
