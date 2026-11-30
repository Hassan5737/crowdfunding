import { ArrowUpRight } from 'lucide-react'
import { EXPLORERS } from '@/lib/config'
import { shortenAddress } from '@/lib/format'

type AddressLinkProps = {
  address: string
  characters?: number
  className?: string
  showIcon?: boolean
}

export function AddressLink({ address, characters = 4, className, showIcon = false }: AddressLinkProps) {
  return (
    <a
      href={`${EXPLORERS.etherscan}/address/${address}`}
      target="_blank"
      rel="noreferrer noopener"
      className={
        className ??
        'inline-flex items-center gap-1 font-mono text-sm text-mist-200 underline-offset-4 transition hover:text-teal-300 hover:underline'
      }
      title={address}
    >
      {shortenAddress(address, characters)}
      {showIcon ? <ArrowUpRight className="size-3" aria-hidden="true" /> : null}
    </a>
  )
}
