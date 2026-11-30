import { Plus, RotateCcw, SearchX, TriangleAlert } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CampaignCard, CampaignCardSkeleton } from '@/components/campaign/CampaignCard'
import {
  CampaignFilters,
} from '@/components/campaign/CampaignFilters'
import {
  isCampaignFilter,
  matchesFilter,
  type CampaignFilter,
} from '@/lib/campaign-filters'
import { buttonClasses } from '@/components/ui/button-classes'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { useCampaigns } from '@/hooks/useCampaigns'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { cn } from '@/lib/cn'

export function CampaignsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filterParam = searchParams.get('filter')
  const filter: CampaignFilter = isCampaignFilter(filterParam) ? filterParam : 'all'
  const query = searchParams.get('q') ?? ''

  const { campaigns, isLoading, isError, refetch } = useCampaigns()
  const { symbol, decimals } = useTokenInfo()

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)

    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }

    setSearchParams(next, { replace: true })
  }

  const counts = useMemo(() => {
    const next: Record<CampaignFilter, number> = {
      all: campaigns.length,
      upcoming: 0,
      active: 0,
      successful: 0,
      failed: 0,
      cancelled: 0,
    }

    for (const campaign of campaigns) {
      if (campaign.status === 'claimed') {
        next.successful += 1
      } else {
        next[campaign.status] += 1
      }
    }

    return next
  }, [campaigns])

  const visible = useMemo(() => {
    const searchId = query.trim().replace(/^#/, '')

    return campaigns.filter((campaign) => {
      if (!matchesFilter(campaign, filter)) {
        return false
      }

      if (searchId === '') {
        return true
      }

      return campaign.id.toString() === searchId
    })
  }, [campaigns, filter, query])

  const hasFilters = filter !== 'all' || query.trim() !== ''

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Campaigns"
        title="The campaign ledger"
        description="Every campaign launched on this deployment, read live from Sepolia. Browse without a wallet; connect only when you want to act."
        actions={
          <Link to="/create" className={buttonClasses('primary', 'md')}>
            <Plus className="size-4" aria-hidden="true" />
            New campaign
          </Link>
        }
      />

      <CampaignFilters
        filter={filter}
        query={query}
        counts={counts}
        onFilterChange={(next) => updateParam('filter', next === 'all' ? '' : next)}
        onQueryChange={(next) => updateParam('q', next)}
      />

      <div className="mt-8">
        {isError ? (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.035] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-300" aria-hidden="true" />
                <div>
                  <p className="font-medium text-mist-100">The campaign ledger could not be loaded</p>
                  <p className="mt-1 text-sm text-mist-400">
                    The Sepolia RPC did not return the launch events. Nothing is cached locally.
                  </p>
                </div>
              </div>
              <button type="button" onClick={refetch} className={buttonClasses('secondary', 'sm')}>
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading campaigns">
            {Array.from({ length: 6 }, (_, index) => (
              <CampaignCardSkeleton key={index} />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <EmptyState
            icon={<Plus className="size-6" aria-hidden="true" />}
            title="No campaigns yet"
            description="This deployment has no campaigns. The first one is open to any wallet on Sepolia — set a goal in HSN and a window of up to 90 days."
            action={
              <Link to="/create" className={buttonClasses('primary')}>
                Create the first campaign
              </Link>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" aria-hidden="true" />}
            title="No campaigns match this view"
            description={
              query.trim()
                ? `No campaign has the ID “${query.trim().replace(/^#/, '')}” on this deployment.`
                : 'Nothing matches the selected status. Clear the filters to see the full ledger.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
                  className={buttonClasses('secondary')}
                >
                  Clear filters
                </button>
              ) : null
            }
          />
        ) : (
          <div className={cn('grid gap-5 md:grid-cols-2 xl:grid-cols-3')}>
            {visible.map((campaign, index) => (
              <Reveal key={campaign.id.toString()} delay={Math.min(index * 0.04, 0.28)}>
                <CampaignCard campaign={campaign} decimals={decimals} symbol={symbol} />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {!isLoading && !isError && campaigns.length > 0 ? (
        <p className="mt-8 text-xs text-mist-500">
          Showing {visible.length} of {campaigns.length} campaigns. Statuses follow chain time and refresh every 15
          seconds.
        </p>
      ) : null}
    </div>
  )
}
