import { ArrowUpRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Countdown } from '@/components/campaign/Countdown'
import { StatusBadge } from '@/components/campaign/StatusBadge'
import { ProgressBar } from '@/components/ui/Progress'
import { formatPercent, formatTokenAmount } from '@/lib/format'
import type { Campaign } from '@/lib/campaign'
import { cn } from '@/lib/cn'

type CampaignCardProps = {
  campaign: Campaign
  decimals: number
  symbol: string
}

export function CampaignCard({ campaign, decimals, symbol }: CampaignCardProps) {
  const goalLabel =
    campaign.goal === 0n
      ? 'No goal set'
      : `${formatTokenAmount(campaign.goal, decimals)} ${symbol} goal`

  const progressTone =
    campaign.status === 'successful' || campaign.status === 'claimed'
      ? 'ember'
      : campaign.status === 'failed'
        ? 'rose'
        : 'gradient'

  return (
    <Link
      to={`/campaigns/${campaign.id.toString()}`}
      className="group block h-full rounded-2xl focus-visible:outline-none"
    >
      <article className="surface surface-hover relative flex h-full flex-col overflow-hidden rounded-2xl p-6 group-hover:-translate-y-0.5 group-hover:border-teal-400/25 group-hover:shadow-[0_28px_70px_-40px_rgb(51_230_196/0.35)] group-focus-visible:border-teal-400/40">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[0.65rem] tracking-[0.14em] text-mist-500 uppercase">
              Campaign #{campaign.id.toString()}
            </p>
            <h3 className="mt-2 truncate text-xl">{goalLabel}</h3>
          </div>
          <StatusBadge status={campaign.status} />
        </div>

        <div className="mt-7 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-3xl leading-none text-mist-50">
              {campaign.goal === 0n ? '—' : `${formatPercent(campaign.progress)}%`}
            </p>
            <p className="mt-1.5 text-xs text-mist-500">funded</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm text-mist-200">
              {formatTokenAmount(campaign.pledged, decimals)} {symbol}
            </p>
            {campaign.goal > 0n ? (
              <p className="mt-1 text-xs text-mist-500">of {formatTokenAmount(campaign.goal, decimals)}</p>
            ) : (
              <p className="mt-1 text-xs text-mist-500">pledged</p>
            )}
          </div>
        </div>

        <ProgressBar
          value={campaign.progress}
          tone={progressTone}
          className="mt-4"
          label={`Campaign ${campaign.id.toString()} funding progress`}
        />

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Countdown startAt={campaign.startAt} endAt={campaign.endAt} className="text-xs" />
          <span className="inline-flex items-center gap-1 text-xs text-mist-500 transition-colors group-hover:text-teal-300">
            View
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-4 text-[0.7rem] text-mist-500">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden="true" />
            {campaign.claimed ? 'Settled' : 'Open to pledges'}
          </span>
          <span className="font-mono">{campaign.creator.slice(0, 6)}…{campaign.creator.slice(-4)}</span>
        </div>
      </article>
    </Link>
  )
}

export function CampaignCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('surface rounded-2xl p-6', className)} aria-hidden="true">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className="h-3 w-24 rounded bg-white/[0.055]" />
          <div className="h-5 w-40 rounded bg-white/[0.055]" />
        </div>
        <div className="h-5 w-20 rounded-full bg-white/[0.055]" />
      </div>
      <div className="mt-8 flex items-end justify-between">
        <div className="h-8 w-16 rounded bg-white/[0.055]" />
        <div className="space-y-2">
          <div className="ml-auto h-4 w-24 rounded bg-white/[0.055]" />
          <div className="ml-auto h-3 w-16 rounded bg-white/[0.055]" />
        </div>
      </div>
      <div className="mt-4 h-2 w-full rounded-full bg-white/[0.055]" />
      <div className="mt-6 flex justify-between">
        <div className="h-3 w-28 rounded bg-white/[0.055]" />
        <div className="h-3 w-10 rounded bg-white/[0.055]" />
      </div>
      <div className="mt-4 h-px w-full bg-white/5" />
      <div className="mt-4 flex justify-between">
        <div className="h-3 w-24 rounded bg-white/[0.055]" />
        <div className="h-3 w-20 rounded bg-white/[0.055]" />
      </div>
    </div>
  )
}
