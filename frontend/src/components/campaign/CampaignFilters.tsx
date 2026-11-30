import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { FILTER_OPTIONS, type CampaignFilter } from '@/lib/campaign-filters'

type CampaignFiltersProps = {
  filter: CampaignFilter
  query: string
  counts: Record<CampaignFilter, number>
  onFilterChange: (filter: CampaignFilter) => void
  onQueryChange: (query: string) => void
}

export function CampaignFilters({ filter, query, counts, onFilterChange, onQueryChange }: CampaignFiltersProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter campaigns by status">
        {FILTER_OPTIONS.map((option) => {
          const active = option.key === filter

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onFilterChange(option.key)}
              aria-pressed={active}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition',
                active
                  ? 'border-teal-400/40 bg-teal-400/10 text-teal-300'
                  : 'border-white/8 bg-white/[0.025] text-mist-400 hover:border-white/15 hover:text-mist-200',
              )}
            >
              {option.label}
              <span className={cn('tabular text-[0.65rem]', active ? 'text-teal-300/70' : 'text-mist-500')}>
                {counts[option.key]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="relative w-full lg:w-64">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist-500"
          aria-hidden="true"
        />
        <label htmlFor="campaign-search" className="sr-only">
          Search campaigns by id
        </label>
        <input
          id="campaign-search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search by campaign ID"
          inputMode="numeric"
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-white/10 bg-ink-900/70 pl-9 pr-9 text-sm text-mist-100 placeholder:text-mist-500/70 transition focus:border-teal-400/50 focus:outline-none focus:ring-2 focus:ring-teal-400/15"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-mist-500 transition hover:bg-white/5 hover:text-mist-200"
            aria-label="Clear search"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
