import { Clock } from 'lucide-react'
import { useChainClock } from '@/hooks/useChainClock'
import { cn } from '@/lib/cn'
import { formatDuration, formatRelative } from '@/lib/format'

type CountdownProps = {
  startAt: number
  endAt: number
  className?: string
  showIcon?: boolean
}

export function Countdown({ startAt, endAt, className, showIcon = true }: CountdownProps) {
  const { now } = useChainClock()

  let label: string
  let urgent = false

  if (now < startAt) {
    label = `Starts in ${formatDuration(startAt - now)}`
  } else if (now <= endAt) {
    const remaining = endAt - now
    label = `Ends in ${formatDuration(remaining)}`
    urgent = remaining < 3_600
  } else {
    label = `Ended ${formatRelative(endAt, now)}`
  }

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 tabular', urgent ? 'text-ember-300' : 'text-mist-400', className)}
    >
      {showIcon ? <Clock className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      {label}
    </span>
  )
}
