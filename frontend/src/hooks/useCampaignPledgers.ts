import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { isAddress, type Address } from 'viem'
import { useReadContracts } from 'wagmi'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import { publicClient } from '@/lib/chain'
import { CHAIN_ID, CROWDFUND_ADDRESS, DEPLOY_BLOCK } from '@/lib/config'

export type Pledger = {
  address: Address
  amount: bigint
}

export function useCampaignPledgers(id: bigint | undefined) {
  const pledgesQuery = useQuery({
    queryKey: ['campaign-pledgers', id?.toString() ?? 'none'],
    enabled: id !== undefined,
    queryFn: async (): Promise<Address[]> => {
      if (id === undefined) {
        return []
      }

      const events = await publicClient.getContractEvents({
        address: CROWDFUND_ADDRESS,
        abi: crowdFundAbi,
        eventName: 'Pledge',
        args: { _id: id },
        fromBlock: DEPLOY_BLOCK,
      })

      const addresses = new Set<Address>()

      for (const event of events) {
        const caller = event.args.caller

        if (caller && isAddress(caller)) {
          addresses.add(caller)
        }
      }

      return [...addresses]
    },
    staleTime: 30_000,
  })

  const addresses = useMemo(() => pledgesQuery.data ?? [], [pledgesQuery.data])

  const balancesQuery = useReadContracts({
    contracts: addresses.map((address) => ({
      address: CROWDFUND_ADDRESS,
      abi: crowdFundAbi,
      functionName: 'pledgedAmount' as const,
      args: [id ?? 0n, address] as const,
      chainId: CHAIN_ID,
    })),
    query: {
      enabled: id !== undefined && addresses.length > 0,
      staleTime: 12_000,
    },
  })

  const pledgers = useMemo(() => {
    return addresses
      .map((address, index) => {
        const entry = balancesQuery.data?.[index]
        const amount = entry?.status === 'success' && typeof entry.result === 'bigint' ? entry.result : 0n
        return { address, amount }
      })
      .filter((pledger) => pledger.amount > 0n)
      .sort((a, b) => (a.amount === b.amount ? 0 : a.amount > b.amount ? -1 : 1))
  }, [addresses, balancesQuery.data])

  return {
    pledgers,
    isLoading: pledgesQuery.isLoading || (addresses.length > 0 && balancesQuery.isLoading),
    isError: pledgesQuery.isError || balancesQuery.isError,
    refetch: () => {
      void pledgesQuery.refetch()
      void balancesQuery.refetch()
    },
  }
}
