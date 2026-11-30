import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { cn } from '@/lib/cn'

type CountUpProps = {
  value: number
  maximumFractionDigits?: number
  minimumFractionDigits?: number
  className?: string
}

export function CountUp({
  value,
  maximumFractionDigits = 0,
  minimumFractionDigits = 0,
  className,
}: CountUpProps) {
  const reduced = useReducedMotion()
  const motionValue = useMotionValue(0)
  const display = useTransform(motionValue, (latest) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits,
      minimumFractionDigits,
    }).format(latest),
  )

  useEffect(() => {
    if (reduced) {
      motionValue.set(value)
      return
    }

    const controls = animate(motionValue, value, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
    })

    return () => controls.stop()
  }, [motionValue, reduced, value])

  return <motion.span className={cn('tabular', className)}>{display}</motion.span>
}
