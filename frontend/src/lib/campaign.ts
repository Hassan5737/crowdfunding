import { zeroAddress, type Address } from 'viem'

export type CampaignStatus = 'upcoming' | 'active' | 'successful' | 'failed' | 'claimed' | 'cancelled'

export type Campaign = {
  id: bigint
  creator: Address
  goal: bigint
  pledged: bigint
  startAt: number
  endAt: number
  claimed: boolean
  status: CampaignStatus
  progress: number
}

export type CampaignState = {
  creator: Address
  goal: bigint
  pledged: bigint
  startAt: number
  endAt: number
  claimed: boolean
}

export function deriveCampaignStatus(campaign: CampaignState, now: number): CampaignStatus {
  if (campaign.creator === zeroAddress) {
    return 'cancelled'
  }

  if (now < campaign.startAt) {
    return 'upcoming'
  }

  if (now <= campaign.endAt) {
    return 'active'
  }

  if (campaign.pledged >= campaign.goal) {
    return campaign.claimed ? 'claimed' : 'successful'
  }

  return 'failed'
}

export function campaignProgress(goal: bigint, pledged: bigint): number {
  if (goal === 0n) {
    return pledged > 0n ? 100 : 0
  }

  const ratio = (pledged * 10_000n) / goal
  return Math.min(100, Number(ratio) / 100)
}

export function sortCampaigns(campaigns: Campaign[]): Campaign[] {
  return [...campaigns].sort((a, b) => Number(b.id - a.id))
}

export const STATUS_LABELS: Record<CampaignStatus, string> = {
  upcoming: 'Upcoming',
  active: 'Active',
  successful: 'Goal reached',
  failed: 'Goal missed',
  claimed: 'Claimed',
  cancelled: 'Cancelled',
}
