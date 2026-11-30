import {
  Ban,
  CircleCheck,
  ExternalLink,
  HandCoins,
  Rocket,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AddressLink } from '@/components/AddressLink'
import type { ActivityItem } from '@/hooks/useActivityFeed'
import { cn } from '@/lib/cn'
import { EXPLORERS } from '@/lib/config'
import { formatDateTime, formatTokenAmount, shortenHash } from '@/lib/format'

const config: Record<ActivityItem['type'], { icon: LucideIcon; label: string; tone: string }> = {
  Launch: { icon: Rocket, label: 'Launch', tone: 'border-violet-400/25 bg-violet-400/10 text-violet-300' },
  Pledge: { icon: HandCoins, label: 'Pledge', tone: 'border-teal-400/25 bg-teal-400/10 text-teal-300' },
  Unpledge: { icon: Undo2, label: 'Unpledge', tone: 'border-white/10 bg-white/[0.05] text-mist-300' },
  Refund: { icon: Undo2, label: 'Refund', tone: 'border-rose-400/25 bg-rose-400/10 text-rose-300' },
  Cancel: { icon: Ban, label: 'Cancel', tone: 'border-white/10 bg-white/[0.05] text-mist-400' },
  Claim: { icon: CircleCheck, label: 'Claim', tone: 'border-ember-400/25 bg-ember-400/10 text-ember-300' },
}

function titleFor(item: ActivityItem, decimals: number, symbol: string): ReactNode {
  switch (item.type) {
    case 'Launch':
      return (
        <>
          Launched campaign{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
    case 'Pledge':
      return (
        <>
          Pledged{' '}
          <span className="font-mono text-mist-50">
            {formatTokenAmount(item.amount ?? 0n, decimals)} {symbol}
          </span>{' '}
          to{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
    case 'Unpledge':
      return (
        <>
          Withdrew{' '}
          <span className="font-mono text-mist-50">
            {formatTokenAmount(item.amount ?? 0n, decimals)} {symbol}
          </span>{' '}
          from{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
    case 'Refund':
      return (
        <>
          Refunded{' '}
          <span className="font-mono text-mist-50">
            {formatTokenAmount(item.amount ?? 0n, decimals)} {symbol}
          </span>{' '}
          from{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
    case 'Claim':
      return (
        <>
          Claimed campaign{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
    case 'Cancel':
      return (
        <>
          Cancelled campaign{' '}
          <Link to={`/campaigns/${item.campaignId.toString()}`} className="text-mist-50 underline-offset-4 hover:text-teal-300 hover:underline">
            #{item.campaignId.toString()}
          </Link>
        </>
      )
  }
}

export function ActivityRow({
  item,
  decimals,
  symbol,
}: {
  item: ActivityItem
  decimals: number
  symbol: string
}) {
  const { icon: Icon, label, tone } = config[item.type]

  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border', tone)}>
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <p className="text-sm leading-relaxed text-mist-300">{titleFor(item, decimals, symbol)}</p>
          <span className={cn('rounded-full border px-2 py-0.5 text-[0.6rem] font-medium tracking-wide uppercase', tone)}>
            {label}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.7rem] text-mist-500">
          {item.actor ? (
            <span className="inline-flex items-center gap-1">
              by
              <AddressLink address={item.actor} characters={4} className="font-mono text-[0.7rem] text-mist-400" />
            </span>
          ) : null}
          {item.goal !== undefined ? (
            <span>
              goal {formatTokenAmount(item.goal, decimals)} {symbol}
            </span>
          ) : null}
          <span aria-hidden="true">·</span>
          <time dateTime={item.timestamp ? new Date(item.timestamp * 1000).toISOString() : undefined}>
            {item.timestamp ? formatDateTime(item.timestamp) : `Block #${item.blockNumber.toString()}`}
          </time>
          <a
            href={`${EXPLORERS.etherscan}/tx/${item.transactionHash}`}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-mono text-[0.7rem] text-mist-500 underline-offset-4 hover:text-teal-300 hover:underline"
            title="View transaction on Etherscan"
          >
            {shortenHash(item.transactionHash, 4)}
            <ExternalLink className="size-2.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </li>
  )
}
