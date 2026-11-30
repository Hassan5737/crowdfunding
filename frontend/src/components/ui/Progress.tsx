import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ProgressBarProps = {
  value: number
  tone?: 'gradient' | 'ember' | 'rose'
  className?: string
  label?: string
}

export function ProgressBar({ value, tone = 'gradient', className, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-white/[0.06]', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
    >
      <div
        className={cn(
          'relative h-full rounded-full transition-[width] duration-700 ease-out',
          tone === 'gradient' &&
            'bg-[linear-gradient(90deg,var(--color-teal-400),var(--color-violet-400))] shadow-[0_0_18px_rgb(51_230_196/0.4)]',
          tone === 'ember' && 'bg-ember-400',
          tone === 'rose' && 'bg-rose-400',
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

type ProgressRingProps = {
  value: number
  size?: number
  stroke?: number
  children?: ReactNode
  className?: string
  label?: string
}

export function ProgressRing({ value, size = 168, stroke = 8, children, className, label }: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      role="img"
      aria-label={label ?? `${Math.round(clamped)} percent funded`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-teal-400)" />
            <stop offset="100%" stopColor="var(--color-violet-400)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(255 255 255 / 0.07)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}
