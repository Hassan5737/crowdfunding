import { useQuery } from '@tanstack/react-query'
import { parseEventLogs, type Address, type Log } from 'viem'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import { publicClient } from '@/lib/chain'
import { CROWDFUND_ADDRESS, DEPLOY_BLOCK } from '@/lib/config'

export type ActivityType = 'Launch' | 'Cancel' | 'Pledge' | 'Unpledge' | 'Claim' | 'Refund'

export type ActivityItem = {
  key: string
  type: ActivityType
  campaignId: bigint
  actor?: Address
  amount?: bigint
  goal?: bigint
  startAt?: number
  endAt?: number
  blockNumber: bigint
  logIndex: number
  transactionHash: `0x${string}`
  timestamp?: number
}

const CHUNK_SIZE = 100_000n
const FALLBACK_SIZE = 10_000n

async function fetchLogRange(fromBlock: bigint, toBlock: bigint): Promise<Log[]> {
  try {
    return await publicClient.getLogs({
      address: CROWDFUND_ADDRESS,
      fromBlock,
      toBlock,
    })
  } catch (error) {
    if (toBlock - fromBlock <= FALLBACK_SIZE) {
      throw error
    }

    const midpoint = fromBlock + (toBlock - fromBlock) / 2n
    const [left, right] = await Promise.all([
      fetchLogRange(fromBlock, midpoint),
      fetchLogRange(midpoint + 1n, toBlock),
    ])

    return [...left, ...right]
  }
}

async function fetchAllLogs(latestBlock: bigint): Promise<Log[]> {
  const logs: Log[] = []

  for (let from = DEPLOY_BLOCK; from <= latestBlock; from += CHUNK_SIZE) {
    const to = from + CHUNK_SIZE - 1n > latestBlock ? latestBlock : from + CHUNK_SIZE - 1n
    const range = await fetchLogRange(from, to)
    logs.push(...range)
  }

  return logs
}

async function fetchTimestamps(blockNumbers: bigint[]): Promise<Map<bigint, number>> {
  const timestamps = new Map<bigint, number>()
  const batch = 6

  for (let index = 0; index < blockNumbers.length; index += batch) {
    const slice = blockNumbers.slice(index, index + batch)
    const blocks = await Promise.all(
      slice.map(async (blockNumber) => {
        try {
          const block = await publicClient.getBlock({ blockNumber })
          return { blockNumber, timestamp: Number(block.timestamp) }
        } catch {
          return null
        }
      }),
    )

    for (const block of blocks) {
      if (block) {
        timestamps.set(block.blockNumber, block.timestamp)
      }
    }
  }

  return timestamps
}

export function useActivityFeed() {
  return useQuery({
    queryKey: ['activity-feed'],
    queryFn: async (): Promise<ActivityItem[]> => {
      const latestBlock = await publicClient.getBlockNumber()
      const logs = await fetchAllLogs(latestBlock)
      const parsed = parseEventLogs({ abi: crowdFundAbi, logs })

      const items: ActivityItem[] = []

      for (const event of parsed) {
        const base = {
          key: `${event.transactionHash}-${event.logIndex}`,
          blockNumber: event.blockNumber,
          logIndex: event.logIndex,
          transactionHash: event.transactionHash,
        }

        switch (event.eventName) {
          case 'Launch':
            items.push({
              ...base,
              type: 'Launch',
              campaignId: event.args.id,
              actor: event.args.creator,
              goal: event.args.goal,
              startAt: Number(event.args.startAt),
              endAt: Number(event.args.endAt),
            })
            break
          case 'Pledge':
            items.push({
              ...base,
              type: 'Pledge',
              campaignId: event.args._id,
              actor: event.args.caller,
              amount: event.args.amount,
            })
            break
          case 'Unpledge':
            items.push({
              ...base,
              type: 'Unpledge',
              campaignId: event.args.id,
              actor: event.args.caller,
              amount: event.args.amount,
            })
            break
          case 'Refund':
            items.push({
              ...base,
              type: 'Refund',
              campaignId: event.args.id,
              actor: event.args.caller,
              amount: event.args.amount,
            })
            break
          case 'Cancel':
          case 'Claim':
            items.push({
              ...base,
              type: event.eventName,
              campaignId: event.args.id,
            })
            break
        }
      }

      const uniqueBlocks = [...new Set(items.map((item) => item.blockNumber))]
      const timestamps = await fetchTimestamps(uniqueBlocks)

      return items
        .map((item) => {
          const timestamp = timestamps.get(item.blockNumber)
          return timestamp !== undefined ? { ...item, timestamp } : item
        })
        .sort((a, b) => {
          if (a.blockNumber === b.blockNumber) {
            return b.logIndex - a.logIndex
          }

          return a.blockNumber > b.blockNumber ? -1 : 1
        })
    },
    staleTime: 45_000,
    refetchInterval: 60_000,
  })
}

export function isActor(item: ActivityItem, address: Address): boolean {
  return item.actor?.toLowerCase() === address.toLowerCase()
}
