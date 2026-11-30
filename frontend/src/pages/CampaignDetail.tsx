import {
  ArrowLeft,
  ArrowUpRight,
  CircleDollarSign,
  ExternalLink,
  Flag,
  Info,
  RotateCcw,
  Target,
  TriangleAlert,
  Users,
  Wallet,
} from 'lucide-react'
import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AddressLink } from '@/components/AddressLink'
import { CampaignTimeline, TimelinePending } from '@/components/campaign/CampaignTimeline'
import { Countdown } from '@/components/campaign/Countdown'
import { PledgerList } from '@/components/campaign/PledgerList'
import { StatusBadge } from '@/components/campaign/StatusBadge'
import { VerificationLinks } from '@/components/VerificationLinks'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/button-classes'
import { Card, Panel } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { Skeleton } from '@/components/ui/Skeleton'
import { useBlockTimestamp } from '@/hooks/useBlockTimestamp'
import { useCampaignPledgers } from '@/hooks/useCampaignPledgers'
import { useCampaigns } from '@/hooks/useCampaigns'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import type { Campaign, CampaignStatus } from '@/lib/campaign'
import { cn } from '@/lib/cn'
import {
  CROWDFUND_ADDRESS,
  CROWDFUND_LINKS,
  EXPLORERS,
  TOKEN_LINKS,
} from '@/lib/config'
import { formatDateTime, formatDuration, formatPercent, formatTokenAmount, shortenHash } from '@/lib/format'

const statusTone: Record<CampaignStatus, string> = {
  upcoming: 'border-violet-400/20 bg-violet-400/[0.05] text-violet-300',
  active: 'border-teal-400/20 bg-teal-400/[0.05] text-teal-300',
  successful: 'border-ember-400/20 bg-ember-400/[0.05] text-ember-300',
  claimed: 'border-ember-400/20 bg-ember-400/[0.05] text-ember-300',
  failed: 'border-rose-400/20 bg-rose-400/[0.05] text-rose-300',
  cancelled: 'border-white/10 bg-white/[0.04] text-mist-300',
}

function statusMessage(campaign: Campaign): string {
  switch (campaign.status) {
    case 'upcoming':
      return `Pledging opens ${formatDateTime(campaign.startAt)}. Until then, only the creator can cancel.`
    case 'active':
      return `Pledging is open until ${formatDateTime(campaign.endAt)}. Pledgers can unpledge through the deadline.`
    case 'successful':
      return `The goal was reached. The creator can claim the pledged total after ${formatDateTime(campaign.endAt)}.`
    case 'claimed':
      return 'The creator claimed the pledged total. The campaign is settled and cannot pay out again.'
    case 'failed':
      return 'The goal was missed. Each backer can refund their own pledge now.'
    case 'cancelled':
      return 'The creator cancelled this campaign before it started. The campaign no longer exists on-chain.'
  }
}

function Term({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/5 py-2.5 last:border-0">
      <dt className="shrink-0 text-xs text-mist-500">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-mist-200">{children}</dd>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-8 sm:px-8">
      <Skeleton className="h-4 w-32" />
      <div className="mt-8 border-b border-white/6 pb-8">
        <Skeleton className="h-6 w-48 rounded-full" />
        <Skeleton className="mt-5 h-12 w-80" />
        <Skeleton className="mt-4 h-4 w-64" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <Skeleton className="h-[26rem] rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <Skeleton className="h-[32rem] rounded-2xl" />
      </div>
    </div>
  )
}

export function CampaignDetailPage() {
  const { id } = useParams()

  const parsedId = useMemo(() => {
    if (!id || !/^\d+$/.test(id)) {
      return undefined
    }

    const value = BigInt(id)
    return value > 0n ? value : undefined
  }, [id])

  const { campaigns, launches, isLoading, isError, refetch } = useCampaigns()
  const campaign = useMemo(
    () => (parsedId === undefined ? undefined : campaigns.find((item) => item.id === parsedId)),
    [campaigns, parsedId],
  )
  const launch = useMemo(
    () => (campaign === undefined ? undefined : launches.find((item) => item.id === campaign.id)),
    [campaign, launches],
  )

  const { timestamp: launchTimestamp } = useBlockTimestamp(launch?.blockNumber)
  const { pledgers, isLoading: pledgersLoading } = useCampaignPledgers(campaign?.id)
  const { symbol, decimals, tokenAddress } = useTokenInfo()

  if (isLoading) {
    return <DetailSkeleton />
  }

  if (isError) {
    return (
      <div className="mx-auto w-full max-w-[820px] px-5 py-24 sm:px-8">
        <Panel className="border-rose-400/20 bg-rose-400/[0.035]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-300" aria-hidden="true" />
              <div>
                <p className="font-medium text-mist-100">Campaign data is unavailable</p>
                <p className="mt-1 text-sm text-mist-400">The Sepolia RPC did not respond. Try again in a moment.</p>
              </div>
            </div>
            <button type="button" onClick={refetch} className={buttonClasses('secondary', 'sm')}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </Panel>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="mx-auto w-full max-w-[820px] px-5 py-20 sm:px-8">
        <EmptyState
          icon={<Target className="size-6" aria-hidden="true" />}
          title="Campaign not found"
          description={`Campaign ${id ?? ''} is not part of this deployment. Campaign IDs start at 1 and are assigned in launch order.`}
          action={
            <Link to="/campaigns" className={buttonClasses('primary')}>
              Back to the ledger
            </Link>
          }
        />
      </div>
    )
  }

  const remaining = campaign.goal > campaign.pledged ? campaign.goal - campaign.pledged : 0n
  const percentLabel = campaign.goal === 0n ? '—' : `${formatPercent(campaign.progress)}%`
  const progressTone =
    campaign.status === 'successful' || campaign.status === 'claimed'
      ? 'ember'
      : campaign.status === 'failed'
        ? 'rose'
        : 'gradient'

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-8 sm:px-8">
      <Link
        to="/campaigns"
        className="inline-flex items-center gap-2 text-sm text-mist-400 transition hover:text-mist-100"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All campaigns
      </Link>

      <header className="mt-6 flex flex-col gap-6 border-b border-white/6 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="outline">Campaign #{campaign.id.toString()}</Badge>
            <StatusBadge status={campaign.status} />
          </div>
          <h1 className="mt-4 text-4xl leading-[1.02] sm:text-5xl">Campaign #{campaign.id.toString()}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mist-400">
            <span>
              Created by <AddressLink address={campaign.creator} characters={5} />
            </span>
            <span className="text-white/15" aria-hidden="true">
              /
            </span>
            <Countdown startAt={campaign.startAt} endAt={campaign.endAt} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={CROWDFUND_LINKS.etherscan}
            target="_blank"
            rel="noreferrer noopener"
            className={buttonClasses('secondary', 'sm')}
          >
            Contract
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          {launch ? (
            <a
              href={`${EXPLORERS.etherscan}/tx/${launch.transactionHash}`}
              target="_blank"
              rel="noreferrer noopener"
              className={buttonClasses('secondary', 'sm')}
            >
              Launch tx {shortenHash(launch.transactionHash, 4)}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg">Funding</h2>
              <span className="font-mono text-xs text-mist-500">#{campaign.id.toString()}</span>
            </div>

            <div className="mt-8 flex flex-col items-center gap-8 sm:flex-row sm:items-center">
              <ProgressRing
                value={campaign.progress}
                label={`Campaign ${campaign.id.toString()} is ${percentLabel} funded`}
              >
                <span className="font-display text-3xl leading-none text-mist-50">{percentLabel}</span>
                <span className="mt-1.5 text-[0.6rem] tracking-[0.16em] text-mist-500 uppercase">funded</span>
              </ProgressRing>

              <div className="w-full min-w-0">
                <p className="text-[0.65rem] tracking-[0.14em] text-mist-500 uppercase">Pledged</p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-4xl leading-none text-mist-50">
                    {formatTokenAmount(campaign.pledged, decimals)}
                  </span>
                  <span className="text-sm font-medium text-mist-400">{symbol}</span>
                </div>
                <p className="mt-2 text-sm text-mist-400">
                  {campaign.goal === 0n
                    ? 'No goal was set for this campaign.'
                    : `${formatTokenAmount(remaining, decimals)} ${symbol} remaining to reach the goal of ${formatTokenAmount(campaign.goal, decimals)}.`}
                </p>

                <ProgressBar
                  value={campaign.progress}
                  tone={progressTone}
                  className="mt-5"
                  label="Funding progress"
                />

                <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.12em] text-mist-500 uppercase">
                      <Target className="size-3" aria-hidden="true" />
                      Goal
                    </p>
                    <p className="mt-1.5 font-mono text-sm text-mist-200">
                      {formatTokenAmount(campaign.goal, decimals)} {symbol}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.12em] text-mist-500 uppercase">
                      <Users className="size-3" aria-hidden="true" />
                      Backers
                    </p>
                    <p className="mt-1.5 font-mono text-sm text-mist-200">{pledgers.length}</p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.12em] text-mist-500 uppercase">
                      <Flag className="size-3" aria-hidden="true" />
                      Deadline
                    </p>
                    <div className="mt-1.5 text-sm">
                      <Countdown startAt={campaign.startAt} endAt={campaign.endAt} showIcon={false} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={cn(
                'mt-8 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm leading-relaxed',
                statusTone[campaign.status],
              )}
            >
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>{statusMessage(campaign)}</p>
            </div>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="text-lg">Timeline</h2>
            {launch ? (
              <CampaignTimeline
                campaign={campaign}
                {...(launchTimestamp !== undefined ? { launchTimestamp } : {})}
                launchTx={launch.transactionHash}
              />
            ) : (
              <TimelinePending />
            )}
          </Card>

          <Card className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg">Pledgers</h2>
              <Badge tone="outline">
                {pledgers.length} {pledgers.length === 1 ? 'position' : 'positions'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-mist-500">
              Current balances read from pledgedAmount({campaign.id.toString()}, address).
            </p>
            <PledgerList
              pledgers={pledgers}
              decimals={decimals}
              symbol={symbol}
              totalPledged={campaign.pledged}
              status={campaign.status}
              isLoading={pledgersLoading}
            />
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg">Campaign terms</h2>
            <dl className="mt-4">
              <Term label="Status">
                <StatusBadge status={campaign.status} />
              </Term>
              <Term label="Creator">
                <AddressLink address={campaign.creator} characters={5} />
              </Term>
              <Term label="Goal">
                {formatTokenAmount(campaign.goal, decimals)} {symbol}
              </Term>
              <Term label="Pledged">
                {formatTokenAmount(campaign.pledged, decimals)} {symbol}
              </Term>
              <Term label="Starts">{formatDateTime(campaign.startAt)}</Term>
              <Term label="Ends">{formatDateTime(campaign.endAt)}</Term>
              <Term label="Duration">{formatDuration(campaign.endAt - campaign.startAt)}</Term>
              <Term label="Claimed">{campaign.claimed ? 'Yes' : 'No'}</Term>
              <Term label="Funding token">
                <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
                  {symbol}
                  <AddressLink address={tokenAddress} characters={4} className="font-mono text-sm text-mist-200" />
                </span>
              </Term>
              <Term label="CrowdFund">
                <AddressLink address={CROWDFUND_ADDRESS} characters={5} />
              </Term>
            </dl>

            <div className="mt-5 border-t border-white/6 pt-4">
              <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.13em] text-mist-500 uppercase">
                <CircleDollarSign className="size-3" aria-hidden="true" />
                Verified source
              </p>
              <VerificationLinks links={CROWDFUND_LINKS} className="mt-3" />
            </div>
            <div className="mt-4 border-t border-white/6 pt-4">
              <p className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.13em] text-mist-500 uppercase">
                HSN token
              </p>
              <VerificationLinks links={TOKEN_LINKS} className="mt-3" />
            </div>
          </Card>

          <Panel className="border-dashed border-white/12 bg-white/[0.015]">
            <div className="flex items-center gap-2 text-mist-100">
              <Wallet className="size-4 text-teal-300" aria-hidden="true" />
              <h2 className="text-lg">Your position</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-mist-400">
              Connect a wallet to read your HSN balance, allowance and pledge for this campaign. Wallet actions unlock
              once a wallet is connected to Sepolia.
            </p>
          </Panel>
        </aside>
      </div>
    </div>
  )
}
