import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-8', className)} role="img" aria-label="CrowdFund">
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-teal-400)" />
          <stop offset="100%" stopColor="var(--color-violet-400)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="rgb(255 255 255 / 0.04)" stroke="rgb(255 255 255 / 0.1)" />
      <path d="M13 27V13h15v4H18.5v2h8v4h-8v4z" fill="url(#logo-gradient)" />
      <circle cx="29" cy="28" r="2.5" fill="var(--color-ember-400)" />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-semibold tracking-[-0.03em] text-mist-50">CrowdFund</span>
        <span className="mt-1 font-mono text-[0.6rem] tracking-[0.16em] text-mist-500 uppercase">On-chain funding</span>
      </span>
    </span>
  )
}
