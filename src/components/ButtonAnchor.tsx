import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { buttonStyles, type ButtonSize, type ButtonVariant } from './buttonStyles'

type ButtonAnchorProps = ComponentProps<'a'> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

// a plain <a> with button styling, for external links (target/rel are the caller's job)
export function ButtonAnchor({ variant, size, className, ...props }: ButtonAnchorProps) {
  return (
    <a
      {...props}
      className={buttonStyles({ variant, size, className: cn('no-underline', className) })}
    />
  )
}
