import { createContext } from 'react'

export type ChainClockValue = {
  now: number
  blockNumber?: bigint
  isLoading: boolean
  isError: boolean
  refetch: () => void
}

export const ChainClockContext = createContext<ChainClockValue | null>(null)
