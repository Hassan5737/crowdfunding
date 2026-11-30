import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ember' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-[linear-gradient(105deg,var(--color-teal-300),var(--color-teal-400)_35%,var(--color-violet-400))] text-ink-950 shadow-[0_14px_40px_-18px_rgb(51_230_196/0.65)] hover:brightness-110 disabled:hover:brightness-100',
  secondary:
    'border border-white/10 bg-white/[0.055] text-mist-100 hover:border-white/20 hover:bg-white/[0.085]',
  ghost: 'text-mist-300 hover:bg-white/[0.06] hover:text-mist-50',
  ember:
    'border border-ember-400/30 bg-ember-400/12 text-ember-300 hover:border-ember-400/50 hover:bg-ember-400/18',
  danger: 'border border-rose-400/30 bg-rose-400/10 text-rose-300 hover:border-rose-400/50 hover:bg-rose-400/15',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 rounded-md px-3.5 text-sm',
  md: 'h-11 gap-2 rounded-lg px-5 text-sm',
  lg: 'h-12 gap-2.5 rounded-xl px-6 text-[0.95rem]',
}

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap font-medium tracking-[-0.01em] transition duration-200 disabled:cursor-not-allowed disabled:opacity-45',
    variants[variant],
    sizes[size],
    className,
  )
}
