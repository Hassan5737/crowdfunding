import { Users } from 'lucide-react'
import { AddressLink } from '@/components/AddressLink'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatPercent, formatTokenAmount } from '@/lib/format'
import type { Pledger } from '@/hooks/useCampaignPledgers'
import type { CampaignStatus } from '@/lib/campaign'

type PledgerListProps = {
  pledgers: Pledger[]
  decimals: number
  symbol: string
  totalPledged: bigint
  status: CampaignStatus
  isLoading: boolean
}

export function PledgerList({ pledgers, decimals, symbol, totalPledged, status, isLoading }: PledgerListProps) {
  if (isLoading) {
    return (
      <div className="mt-5 space-y-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    )
  }

  if (status === 'cancelled') {
    return (
      <p className="mt-5 rounded-lg border border-dashed border-white/10 px-4 py-5 text-center text-sm text-mist-500">
        The campaign was cancelled before pledging opened.
      </p>
    )
  }

  if (pledgers.length === 0) {
    return (
      <div className="mt-5 flex flex-col items-center rounded-lg border border-dashed border-white/10 px-4 py-8 text-center">
        <Users className="size-5 text-mist-500" aria-hidden="true" />
        <p className="mt-2 text-sm text-mist-300">No active pledges</p>
        <p className="mt-1 max-w-xs text-xs text-mist-500">
          Positions appear here once a wallet pledges. Fully unpledged positions are not listed.
        </p>
      </div>
    )
  }

  return (
    <ul className="mt-5 divide-y divide-white/6">
      {pledgers.map((pledger) => {
        const share = totalPledged > 0n ? Number((pledger.amount * 10_000n) / totalPledged) / 100 : 0

        return (
          <li key={pledger.address} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="size-1.5 shrink-0 rounded-full bg-teal-400/70" aria-hidden="true" />
              <AddressLink address={pledger.address} characters={5} />
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono text-sm text-mist-200">
                {formatTokenAmount(pledger.amount, decimals)} {symbol}
              </p>
              <p className="mt-0.5 text-[0.65rem] text-mist-500">{formatPercent(share)}% of pledged</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
