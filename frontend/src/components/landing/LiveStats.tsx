import { Activity, CircleDollarSign, Flag, Rocket, RotateCcw, TriangleAlert } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { formatUnits } from 'viem'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/button-classes'
import { CountUp } from '@/components/ui/CountUp'
import { Panel } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { useCampaigns } from '@/hooks/useCampaigns'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useChainClock } from '@/hooks/useChainClock'

export function LiveStats() {
  const { campaigns, isLoading, isError, refetch } = useCampaigns()
  const { symbol, decimals } = useTokenInfo()
  const { blockNumber } = useChainClock()

  const stats = useMemo(() => {
    let active = 0
    let reached = 0
    let upcoming = 0
    let pledged = 0n

    for (const campaign of campaigns) {
      if (campaign.status === 'active') {
        active += 1
      }
      if (campaign.status === 'successful' || campaign.status === 'claimed') {
        reached += 1
      }
      if (campaign.status === 'upcoming') {
        upcoming += 1
      }
      if (campaign.status !== 'cancelled') {
        pledged += campaign.pledged
      }
    }

    return { active, reached, upcoming, pledged }
  }, [campaigns])

  if (isError) {
    return (
      <Panel tone="default" className="border-rose-400/20 bg-rose-400/[0.035]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-300" aria-hidden="true" />
            <div>
              <p className="font-medium text-mist-100">Could not read the contract right now</p>
              <p className="mt-1 text-sm text-mist-400">
                The public Sepolia RPC did not respond. Campaign data will appear once the connection recovers.
              </p>
            </div>
          </div>
          <button type="button" onClick={refetch} className={buttonClasses('secondary', 'sm')}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      </Panel>
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Campaigns launched"
          icon={<Flag className="size-4" aria-hidden="true" />}
          loading={isLoading}
          value={<CountUp value={campaigns.length} />}
          hint="IDs start at 1 and are never reused"
        />
        <StatCard
          label="Active now"
          icon={<Activity className="size-4" aria-hidden="true" />}
          loading={isLoading}
          value={<CountUp value={stats.active} />}
          hint={
            stats.upcoming > 0
              ? `${stats.upcoming} upcoming ${stats.upcoming === 1 ? 'campaign' : 'campaigns'}`
              : 'Pledges accepted while the window is open'
          }
        />
        <StatCard
          label={`${symbol} pledged`}
          icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
          loading={isLoading}
          value={
            <span className="flex items-baseline gap-1.5">
              <CountUp value={Number(formatUnits(stats.pledged, decimals))} maximumFractionDigits={2} />
              <span className="font-sans text-sm font-medium text-mist-400">{symbol}</span>
            </span>
          }
          hint={`${decimals} decimals, read from the token contract`}
        />
        <StatCard
          label="Goals reached"
          icon={<Rocket className="size-4" aria-hidden="true" />}
          loading={isLoading}
          value={<CountUp value={stats.reached} />}
          hint="Claimed or ready to be claimed"
        />
      </div>

      <div className="flex items-center justify-between gap-4 text-xs text-mist-500">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-teal-400 motion-safe:animate-pulse-soft" aria-hidden="true" />
          Live from Sepolia
        </span>
        {blockNumber !== undefined ? (
          <span className="font-mono">Block #{new Intl.NumberFormat('en-US').format(blockNumber)}</span>
        ) : (
          <Badge tone="outline">Syncing clock</Badge>
        )}
      </div>

      {!isLoading && campaigns.length === 0 ? (
        <Panel className="border-teal-400/15 bg-teal-400/[0.03]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                <Rocket className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg">The ledger is empty</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-mist-400">
                  No campaign has been launched on this deployment yet. The first launch is open to any wallet on
                  Sepolia.
                </p>
              </div>
            </div>
            <Link to="/create" className={buttonClasses('primary', 'sm', 'shrink-0')}>
              Create the first campaign
            </Link>
          </div>
        </Panel>
      ) : null}
    </div>
  )
}
