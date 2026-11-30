import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Skeleton } from './Skeleton'

type StatCardProps = {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon: ReactNode
  loading?: boolean
  className?: string
}

export function StatCard({ label, value, hint, icon, loading = false, className }: StatCardProps) {
  return (
    <div className={cn('surface surface-hover rounded-xl p-5 hover:border-white/12', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.65rem] font-medium tracking-[0.13em] text-mist-500 uppercase">{label}</span>
        <span className="text-teal-300/80">{icon}</span>
      </div>
      {loading ? (
        <Skeleton className="mt-4 h-9 w-24" />
      ) : (
        <div className="mt-3 font-display text-[1.9rem] leading-none text-mist-50">{value}</div>
      )}
      {hint ? <div className="mt-3 text-xs text-mist-500">{hint}</div> : null}
    </div>
  )
}
