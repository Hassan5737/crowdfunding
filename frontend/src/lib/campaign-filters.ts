import type { Campaign } from './campaign'

export type CampaignFilter = 'all' | 'upcoming' | 'active' | 'successful' | 'failed' | 'cancelled'

export const FILTER_OPTIONS: Array<{ key: CampaignFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'successful', label: 'Successful' },
  { key: 'failed', label: 'Failed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function isCampaignFilter(value: string | null): value is CampaignFilter {
  return FILTER_OPTIONS.some((option) => option.key === value)
}

export function matchesFilter(campaign: Campaign, filter: CampaignFilter): boolean {
  if (filter === 'all') {
    return true
  }

  if (filter === 'successful') {
    return campaign.status === 'successful' || campaign.status === 'claimed'
  }

  return campaign.status === filter
}
