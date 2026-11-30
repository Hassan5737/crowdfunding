import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Badge } from './Badge'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  className?: string
}

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-6 pb-10 pt-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl space-y-4">
        {eyebrow ? (
          <Badge tone="teal" dot>
            {eyebrow}
          </Badge>
        ) : null}
        <h1 className="text-4xl leading-[1.02] sm:text-5xl">{title}</h1>
        {description ? <div className="max-w-xl text-[0.95rem] leading-relaxed text-mist-400">{description}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-3">{actions}</div> : null}
    </header>
  )
}
