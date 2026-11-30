import { useContext } from 'react'
import { ChainClockContext, type ChainClockValue } from '@/lib/chain-clock-context'

export function useChainClock(): ChainClockValue {
  const context = useContext(ChainClockContext)

  if (!context) {
    throw new Error('useChainClock must be used inside ChainClockProvider')
  }

  return context
}
