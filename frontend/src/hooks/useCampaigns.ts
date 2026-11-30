import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { isAddress, zeroAddress, type Address } from 'viem'
import { useReadContracts } from 'wagmi'
import { useChainClock } from '@/hooks/useChainClock'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import { publicClient } from '@/lib/chain'
import { CHAIN_ID, CROWDFUND_ADDRESS, DEPLOY_BLOCK } from '@/lib/config'
import {
  campaignProgress,
  deriveCampaignStatus,
  sortCampaigns,
  type Campaign,
  type CampaignState,
} from '@/lib/campaign'

type CampaignTuple = readonly [Address, bigint, bigint, number, number, boolean]

type LaunchRecord = {
  id: bigint
  creator: Address
  goal: bigint
  startAt: number
  endAt: number
  blockNumber: bigint
  transactionHash: `0x${string}`
}

function useLaunchEvents() {
  return useQuery({
    queryKey: ['crowdfund', 'launches'],
    queryFn: async (): Promise<LaunchRecord[]> => {
      const events = await publicClient.getContractEvents({
        address: CROWDFUND_ADDRESS,
        abi: crowdFundAbi,
        eventName: 'Launch',
        fromBlock: DEPLOY_BLOCK,
      })

      return events.flatMap((event) => {
        const { id, creator, goal, startAt, endAt } = event.args

        if (id === undefined || goal === undefined || startAt === undefined || endAt === undefined) {
          return []
        }

        if (!creator || !isAddress(creator)) {
          return []
        }

        return [
          {
            id,
            creator: creator,
            goal,
            startAt,
            endAt,
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
          },
        ]
      })
    },
    staleTime: 30_000,
  })
}

export function useCampaigns() {
  const launchesQuery = useLaunchEvents()
  const { now } = useChainClock()
  const queryClient = useQueryClient()

  const ids = useMemo(() => launchesQuery.data?.map((launch) => launch.id) ?? [], [launchesQuery.data])

  const contracts = useMemo(
    () =>
      ids.map((id) => ({
        address: CROWDFUND_ADDRESS,
        abi: crowdFundAbi,
        functionName: 'campaigns' as const,
        args: [id] as const,
        chainId: CHAIN_ID,
      })),
    [ids],
  )

  const statesQuery = useReadContracts({
    contracts,
    query: {
      enabled: ids.length > 0,
      staleTime: 12_000,
    },
  })

  const campaigns = useMemo(() => {
    if (!launchesQuery.data) {
      return []
    }

    const result: Campaign[] = []

    launchesQuery.data.forEach((launch, index) => {
      const state = statesQuery.data?.[index]
      let current: CampaignState = {
        creator: launch.creator,
        goal: launch.goal,
        pledged: 0n,
        startAt: launch.startAt,
        endAt: launch.endAt,
        claimed: false,
      }

      if (state?.status === 'success') {
        const tuple = state.result as CampaignTuple | undefined

        if (tuple) {
          const [creator, goal, pledged, startAt, endAt, claimed] = tuple

          if (creator === zeroAddress) {
            current = { ...current, creator: zeroAddress }
          } else {
            current = { creator, goal, pledged, startAt, endAt, claimed }
          }
        }
      }

      result.push({
        id: launch.id,
        ...current,
        status: deriveCampaignStatus(current, now),
        progress: campaignProgress(current.goal, current.pledged),
      })
    })

    return sortCampaigns(result)
  }, [launchesQuery.data, statesQuery.data, now])

  const refetch = useCallback(() => {
    void queryClient.invalidateQueries()
  }, [queryClient])

  return {
    campaigns,
    launches: launchesQuery.data ?? [],
    isLoading: launchesQuery.isLoading || (ids.length > 0 && statesQuery.isLoading),
    isError: launchesQuery.isError || statesQuery.isError,
    refetch,
  }
}
