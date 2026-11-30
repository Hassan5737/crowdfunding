import { erc20Abi, zeroAddress } from 'viem'
import { useAccount, useReadContract } from 'wagmi'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import { CHAIN_ID, CROWDFUND_ADDRESS, TOKEN_ADDRESS } from '@/lib/config'

export function useTokenBalance() {
  const { address } = useAccount()

  const query = useReadContract({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [address ?? zeroAddress],
    chainId: CHAIN_ID,
    query: {
      enabled: Boolean(address),
      staleTime: 12_000,
    },
  })

  return {
    balance: query.data ?? 0n,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}

export function useAllowance() {
  const { address } = useAccount()

  const query = useReadContract({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: 'allowance',
    args: [address ?? zeroAddress, CROWDFUND_ADDRESS],
    chainId: CHAIN_ID,
    query: {
      enabled: Boolean(address),
      staleTime: 12_000,
    },
  })

  return {
    allowance: query.data ?? 0n,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}

export function useMyPledge(campaignId: bigint | undefined) {
  const { address } = useAccount()

  const query = useReadContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'pledgedAmount',
    args: [campaignId ?? 0n, address ?? zeroAddress],
    chainId: CHAIN_ID,
    query: {
      enabled: Boolean(address) && campaignId !== undefined,
      staleTime: 12_000,
    },
  })

  return {
    pledge: query.data ?? 0n,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
