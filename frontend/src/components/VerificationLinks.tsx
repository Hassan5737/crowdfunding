import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

type VerificationLinksProps = {
  links: { etherscan: string; blockscout: string; sourcify: string }
  className?: string
}

export function VerificationLinks({ links, className }: VerificationLinksProps) {
  const items = [
    { label: 'Etherscan', href: links.etherscan },
    { label: 'Blockscout', href: links.blockscout },
    { label: 'Sourcify', href: links.sourcify },
  ]

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          className="group inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-teal-400/[0.055] px-3 py-1.5 text-xs text-teal-300 transition hover:border-teal-400/40 hover:bg-teal-400/10"
        >
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          {item.label}
          <ArrowUpRight className="size-3 opacity-50 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}
