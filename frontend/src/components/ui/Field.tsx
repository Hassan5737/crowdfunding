import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type FieldProps = ComponentPropsWithoutRef<'input'> & {
  label: string
  hint?: ReactNode | undefined
  error?: string | undefined
  suffix?: ReactNode | undefined
}

export function Field({ label, hint, error, suffix, id, className, ...props }: FieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="flex items-center justify-between text-sm font-medium text-mist-100">
        {label}
        {hint ? (
          <span id={`${inputId}-hint`} className="text-xs font-normal text-mist-500">
            {hint}
          </span>
        ) : null}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-11 w-full rounded-lg border border-white/10 bg-ink-900/80 px-3.5 text-sm text-mist-50 placeholder:text-mist-500/70',
            'transition focus:border-teal-400/50 focus:bg-ink-900 focus:outline-none focus:ring-2 focus:ring-teal-400/15',
            error && 'border-rose-400/50 focus:border-rose-400/60 focus:ring-rose-400/15',
            suffix ? 'pr-16' : undefined,            className,
          )}
          {...props}
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-mist-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function FieldGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <fieldset className={cn('space-y-5', className)}>{children}</fieldset>
}
