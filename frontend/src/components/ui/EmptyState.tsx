import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type EmptyStateProps = {
  icon: ReactNode
  title: string
  description: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.018] px-6 py-16 text-center',
        className,
      )}
    >
      <div className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/[0.06] text-teal-300">
        {icon}
      </div>
      <h2 className="text-xl">{title}</h2>
      <div className="mt-2 max-w-md text-sm leading-relaxed text-mist-400">{description}</div>
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  )
}
