import { useQuery } from '@tanstack/react-query'
import { publicClient } from '@/lib/chain'

export function useBlockTimestamp(blockNumber: bigint | undefined) {
  const query = useQuery({
    queryKey: ['block-timestamp', blockNumber?.toString() ?? 'none'],
    enabled: blockNumber !== undefined,
    queryFn: async () => {
      const block = await publicClient.getBlock({ blockNumber })
      return Number(block.timestamp)
    },
    staleTime: 600_000,
  })

  return {
    timestamp: query.data,
    isLoading: query.isLoading,
  }
}
