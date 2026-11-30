import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ChainClockContext } from '@/lib/chain-clock-context'
import { publicClient } from '@/lib/chain'
import { useWallClock } from '@/lib/wall-clock'

export function ChainClockProvider({ children }: { children: ReactNode }) {
  const query = useQuery({
    queryKey: ['chain-clock'],
    queryFn: () => publicClient.getBlock({ blockTag: 'latest' }),
    refetchInterval: 15_000,
    staleTime: 10_000,
  })

  const wallNow = useWallClock()
  const blockTime = query.data ? Number(query.data.timestamp) : undefined
  const offset = blockTime === undefined ? 0 : blockTime - Math.floor(query.dataUpdatedAt / 1000)
  const now = blockTime === undefined ? wallNow : wallNow + offset

  const value = {
    now,
    ...(query.data ? { blockNumber: query.data.number } : {}),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch()
    },
  }

  return <ChainClockContext.Provider value={value}>{children}</ChainClockContext.Provider>
}
