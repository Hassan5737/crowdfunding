import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-white/[0.055]',
        'after:absolute after:inset-0 after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.06),transparent)] after:bg-[length:200%_100%] motion-safe:after:animate-shimmer',
        className,
      )}
      aria-hidden="true"
    />
  )
}
