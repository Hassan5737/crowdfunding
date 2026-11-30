import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type TooltipProps = {
  content: ReactNode
  children: ReactNode
  side?: 'top' | 'bottom'
  className?: string
  focusable?: boolean
}

export function Tooltip({ content, children, side = 'top', className, focusable = false }: TooltipProps) {
  const id = useId()

  return (
    <span
      className={cn('group relative inline-flex', className)}
      tabIndex={focusable ? 0 : undefined}
      aria-describedby={content ? id : undefined}
    >
      {children}
      {content ? (
        <span
          id={id}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2 rounded-lg border border-white/10 bg-ink-800/95 px-3 py-2 text-center text-xs leading-relaxed text-mist-200 opacity-0 shadow-xl backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {content}
        </span>
      ) : null}
    </span>
  )
}
