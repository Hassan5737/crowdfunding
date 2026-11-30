import { ArrowRight, CircleDollarSign, Flag, HandCoins, Plus, RotateCcw, TriangleAlert, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { Link, useSearchParams } from 'react-router-dom'
import { ActivityRow } from '@/components/activity/ActivityRow'
import { StatusBadge } from '@/components/campaign/StatusBadge'
import { buttonClasses } from '@/components/ui/button-classes'
import { Card, Panel } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { useActivityFeed, isActor, type ActivityItem, type ActivityType } from '@/hooks/useActivityFeed'
import { useCampaigns } from '@/hooks/useCampaigns'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useWalletModal } from '@/hooks/useWalletModal'
import { cn } from '@/lib/cn'
import { formatTokenAmount } from '@/lib/format'

type FeedFilter = 'all' | 'launches' | 'pledges' | 'settlements'

const FILTERS: Array<{ key: FeedFilter; label: string; types: ActivityType[] }> = [
  { key: 'all', label: 'All', types: [] },
  { key: 'launches', label: 'Launches', types: ['Launch', 'Cancel'] },
  { key: 'pledges', label: 'Pledges', types: ['Pledge', 'Unpledge'] },
  { key: 'settlements', label: 'Settlements', types: ['Claim', 'Refund'] },
]

function matchesFeedFilter(item: ActivityItem, filter: FeedFilter): boolean {
  if (filter === 'all') {
    return true
  }

  return FILTERS.find((entry) => entry.key === filter)?.types.includes(item.type) ?? true
}

function ActivitySkeleton() {
  return (
    <Card className="divide-y divide-white/6 p-5 sm:p-6">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <Skeleton className="size-9 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </Card>
  )
}

export function ActivityPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'mine' ? 'mine' : 'feed'
  const filterParam = searchParams.get('type')
  const filter: FeedFilter = FILTERS.some((entry) => entry.key === filterParam)
    ? (filterParam as FeedFilter)
    : 'all'

  const { data, isLoading, isError, refetch, isFetching } = useActivityFeed()
  const { campaigns, isLoading: campaignsLoading } = useCampaigns()
  const { symbol, decimals } = useTokenInfo()
  const { address, isConnected } = useAccount()
  const { open } = useWalletModal()

  const [visibleCount, setVisibleCount] = useState(15)

  const items = useMemo(() => data ?? [], [data])

  const visible = useMemo(
    () => items.filter((item) => matchesFeedFilter(item, filter)),
    [items, filter],
  )

  const myCampaignIds = useMemo(() => {
    if (!address) {
      return new Set<string>()
    }

    return new Set(
      campaigns
        .filter((campaign) => campaign.creator.toLowerCase() === address.toLowerCase())
        .map((campaign) => campaign.id.toString()),
    )
  }, [campaigns, address])

  const myItems = useMemo(() => {
    if (!address) {
      return []
    }

    return items.filter((item) => {
      if (isActor(item, address)) {
        return true
      }

      if ((item.type === 'Claim' || item.type === 'Cancel') && myCampaignIds.has(item.campaignId.toString())) {
        return true
      }

      return false
    })
  }, [items, address, myCampaignIds])

  const myCampaigns = useMemo(
    () => (address ? campaigns.filter((campaign) => campaign.creator.toLowerCase() === address.toLowerCase()) : []),
    [campaigns, address],
  )

  const summary = useMemo(() => {
    let pledged = 0n
    let refunded = 0n

    for (const item of myItems) {
      if (item.type === 'Pledge' && item.amount) {
        pledged += item.amount
      }
      if (item.type === 'Refund' && item.amount) {
        refunded += item.amount
      }
    }

    return { pledged, refunded }
  }, [myItems])

  const setTab = (next: 'feed' | 'mine') => {
    const params = new URLSearchParams(searchParams)

    if (next === 'mine') {
      params.set('tab', 'mine')
    } else {
      params.delete('tab')
    }

    setSearchParams(params, { replace: true })
  }

  const setFilter = (next: FeedFilter) => {
    const params = new URLSearchParams(searchParams)
    setVisibleCount(15)

    if (next === 'all') {
      params.delete('type')
    } else {
      params.set('type', next)
    }

    setSearchParams(params, { replace: true })
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Activity"
        title="Every move, on-chain"
        description="Launches, pledges, withdrawals and settlements read from the CrowdFund contract. The feed needs no wallet; My activity needs one."
        actions={
          <Link to="/create" className={buttonClasses('primary', 'md')}>
            <Plus className="size-4" aria-hidden="true" />
            New campaign
          </Link>
        }
      />

      <div
        className="mt-2 inline-flex rounded-xl border border-white/8 bg-white/[0.025] p-1"
        role="tablist"
        aria-label="Activity views"
      >
        {[
          { key: 'feed' as const, label: 'All activity' },
          { key: 'mine' as const, label: 'My activity' },
        ].map((entry) => (
          <button
            key={entry.key}
            id={`activity-tab-${entry.key}`}
            type="button"
            role="tab"
            aria-selected={tab === entry.key}
            aria-controls={`activity-panel-${entry.key}`}
            onClick={() => setTab(entry.key)}
            className={cn(
              'h-9 rounded-lg px-4 text-sm font-medium transition',
              tab === entry.key
                ? 'bg-white/[0.08] text-mist-50 shadow-sm'
                : 'text-mist-400 hover:text-mist-100',
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === 'feed' ? (
        <section className="mt-7" aria-label="All activity" id="activity-panel-feed" role="tabpanel" aria-labelledby="activity-tab-feed">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter activity by type">
              {FILTERS.map((entry) => {
                const count =
                  entry.key === 'all' ? items.length : items.filter((item) => matchesFeedFilter(item, entry.key)).length

                return (
                  <button
                    key={entry.key}
                    type="button"
                    aria-pressed={filter === entry.key}
                    onClick={() => setFilter(entry.key)}
                    className={cn(
                      'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition',
                      filter === entry.key
                        ? 'border-teal-400/40 bg-teal-400/10 text-teal-300'
                        : 'border-white/8 bg-white/[0.02] text-mist-400 hover:border-white/15 hover:text-mist-200',
                    )}
                  >
                    {entry.label}
                    <span className="tabular text-[0.6rem] text-mist-500">{count}</span>
                  </button>
                )
              })}
            </div>
            {items.length > 0 ? (
              <span className="inline-flex items-center gap-2 text-xs text-mist-500">
                <span
                  className={cn(
                    'size-1.5 rounded-full bg-teal-400',
                    isFetching && 'motion-safe:animate-pulse-soft',
                  )}
                  aria-hidden="true"
                />
                {isFetching ? 'Refreshing feed' : `${items.length} events on-chain`}
              </span>
            ) : null}
          </div>

          {isError ? (
            <Panel className="border-rose-400/20 bg-rose-400/[0.035]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-300" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-mist-100">Activity could not be read</p>
                    <p className="mt-1 text-sm text-mist-400">
                      The Sepolia RPC did not return the contract logs. Retry to read the chain again.
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => void refetch()} className={buttonClasses('secondary', 'sm')}>
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            </Panel>
          ) : isLoading ? (
            <ActivitySkeleton />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Flag className="size-6" aria-hidden="true" />}
              title="No on-chain activity yet"
              description="Nothing has happened on this deployment. Launch the first campaign and its events will appear here."
              action={
                <Link to="/create" className={buttonClasses('primary')}>
                  Create the first campaign
                </Link>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={<HandCoins className="size-6" aria-hidden="true" />}
              title="Nothing in this category"
              description="No events of this type have been emitted yet. Switch back to All to see everything."
              action={
                <button type="button" onClick={() => setFilter('all')} className={buttonClasses('secondary')}>
                  Show all activity
                </button>
              }
            />
          ) : (
            <>
              <Card className="p-5 sm:p-6">
                <ol className="divide-y divide-white/6">
                  {visible.slice(0, visibleCount).map((item) => (
                    <ActivityRow key={item.key} item={item} decimals={decimals} symbol={symbol} />
                  ))}
                </ol>
              </Card>

              {visible.length > visibleCount ? (
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((value) => value + 20)}
                    className={buttonClasses('secondary', 'md')}
                  >
                    Show more
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>
      ) : (
        <section className="mt-7" aria-label="My activity" id="activity-panel-mine" role="tabpanel" aria-labelledby="activity-tab-mine">
          {!isConnected || !address ? (
            <EmptyState
              icon={<Wallet className="size-6" aria-hidden="true" />}
              title="Connect to see your activity"
              description="Your launches, pledges, withdrawals and refunds are keyed to your wallet. Connect a wallet on Sepolia to read them."
              action={
                <button type="button" onClick={open} className={buttonClasses('primary')}>
                  <Wallet className="size-4" aria-hidden="true" />
                  Connect wallet
                </button>
              }
            />
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  label="Campaigns created"
                  icon={<Flag className="size-4" aria-hidden="true" />}
                  loading={campaignsLoading}
                  value={myCampaigns.length}
                  hint="Wallets can launch any number"
                />
                <StatCard
                  label={`${symbol} pledged`}
                  icon={<HandCoins className="size-4" aria-hidden="true" />}
                  loading={isLoading}
                  value={
                    <span className="flex items-baseline gap-1.5">
                      {formatTokenAmount(summary.pledged, decimals)}
                      <span className="font-sans text-sm font-medium text-mist-400">{symbol}</span>
                    </span>
                  }
                  hint="Total pledged from this wallet"
                />
                <StatCard
                  label={`${symbol} refunded`}
                  icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
                  loading={isLoading}
                  value={
                    <span className="flex items-baseline gap-1.5">
                      {formatTokenAmount(summary.refunded, decimals)}
                      <span className="font-sans text-sm font-medium text-mist-400">{symbol}</span>
                    </span>
                  }
                  hint="Returned after missed goals"
                />
              </div>

              <Card className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg">Your campaigns</h2>
                  <Link to="/create" className={buttonClasses('ghost', 'sm')}>
                    <Plus className="size-3.5" aria-hidden="true" />
                    Launch another
                  </Link>
                </div>
                {campaignsLoading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 2 }, (_, index) => (
                      <Skeleton key={index} className="h-12 rounded-lg" />
                    ))}
                  </div>
                ) : myCampaigns.length === 0 ? (
                  <p className="mt-4 rounded-lg border border-dashed border-white/10 px-4 py-6 text-center text-sm text-mist-500">
                    This wallet has not created a campaign.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-white/6">
                    {myCampaigns.map((campaign) => (
                      <li key={campaign.id.toString()}>
                        <Link
                          to={`/campaigns/${campaign.id.toString()}`}
                          className="flex flex-wrap items-center justify-between gap-3 py-3 transition hover:text-teal-300"
                        >
                          <span className="flex items-center gap-3">
                            <span className="font-mono text-xs text-mist-500">#{campaign.id.toString()}</span>
                            <span className="text-sm text-mist-200">
                              {formatTokenAmount(campaign.goal, decimals)} {symbol} goal
                            </span>
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="font-mono text-xs text-mist-500">
                              {formatTokenAmount(campaign.pledged, decimals)} {symbol} pledged
                            </span>
                            <StatusBadge status={campaign.status} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg">Your event history</h2>
                  <span className="text-xs text-mist-500">
                    {myItems.length} {myItems.length === 1 ? 'event' : 'events'}
                  </span>
                </div>
                {isLoading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }, (_, index) => (
                      <Skeleton key={index} className="h-12 rounded-lg" />
                    ))}
                  </div>
                ) : myItems.length === 0 ? (
                  <p className="mt-4 rounded-lg border border-dashed border-white/10 px-4 py-6 text-center text-sm text-mist-500">
                    No launches, pledges or refunds from this wallet yet.{' '}
                    <Link to="/campaigns" className="text-teal-300 underline-offset-4 hover:underline">
                      Browse campaigns
                    </Link>
                    .
                  </p>
                ) : (
                  <ol className="mt-4 divide-y divide-white/6">
                    {myItems.slice(0, visibleCount).map((item) => (
                      <ActivityRow key={item.key} item={item} decimals={decimals} symbol={symbol} />
                    ))}
                  </ol>
                )}
                {myItems.length > visibleCount ? (
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((value) => value + 20)}
                      className={buttonClasses('secondary', 'sm')}
                    >
                      Show more
                    </button>
                  </div>
                ) : null}
              </Card>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
