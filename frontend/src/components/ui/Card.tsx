import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CardProps = {
  className?: string
  children: ReactNode
}

export function Card({ className, children }: CardProps) {
  return <div className={cn('surface rounded-2xl', className)}>{children}</div>
}

type PanelProps = CardProps & {
  tone?: 'default' | 'teal' | 'violet' | 'ember'
}

export function Panel({ tone = 'default', className, children }: PanelProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border p-6',
        tone === 'default' && 'border-white/8 bg-white/[0.025]',
        tone === 'teal' && 'border-teal-400/20 bg-teal-400/[0.045]',
        tone === 'violet' && 'border-violet-400/20 bg-violet-400/[0.045]',
        tone === 'ember' && 'border-ember-400/20 bg-ember-400/[0.045]',
        className,
      )}
    >
      {children}
    </div>
  )
}
