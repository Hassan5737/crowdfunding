import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'neutral' | 'teal' | 'violet' | 'ember' | 'rose' | 'outline'

const tones: Record<Tone, string> = {
  neutral: 'border-white/10 bg-white/[0.05] text-mist-300',
  teal: 'border-teal-400/25 bg-teal-400/10 text-teal-300',
  violet: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  ember: 'border-ember-400/25 bg-ember-400/10 text-ember-300',
  rose: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  outline: 'border-white/12 bg-transparent text-mist-300',
}

type BadgeProps = {
  tone?: Tone
  dot?: boolean
  pulse?: boolean
  className?: string
  children: ReactNode
}

export function Badge({ tone = 'neutral', dot = false, pulse = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-medium tracking-[0.04em] uppercase',
        tones[tone],
        className,
      )}
    >
      {dot ? (
        <span
          className={cn('size-1.5 shrink-0 rounded-full bg-current', pulse && 'motion-safe:animate-pulse-soft')}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  )
}
