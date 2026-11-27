import { cn } from './utils'

describe('cn', () => {
  it('merges conflicting tailwind classes and drops falsy values', () => {
    const hidden: string | false = Math.random() > 2 && 'hidden'
    expect(cn('px-2 text-sm', hidden, 'px-4')).toBe('text-sm px-4')
  })
})
