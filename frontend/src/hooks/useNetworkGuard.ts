import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { CHAIN_ID, CHAIN_NAME } from '@/lib/config'

export function useNetworkGuard() {
  const { isConnected, chain } = useAccount()
  const chainId = useChainId()
  const { switchChainAsync, isPending, error, reset } = useSwitchChain()

  const wrongNetwork = isConnected && chainId !== CHAIN_ID

  const switchToSepolia = async () => {
    reset()

    try {
      await switchChainAsync({ chainId: CHAIN_ID })
    } catch {
      // Errors are surfaced by the caller through `error`.
    }
  }

  return {
    isConnected,
    chainId,
    wrongNetwork,
    connectedChainName: chain?.name,
    chainName: CHAIN_NAME,
    switchToSepolia,
    isSwitching: isPending,
    error,
  }
}
