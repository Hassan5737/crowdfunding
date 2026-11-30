import { getAddress, isAddress } from 'viem'
import { erc20Abi } from 'viem'
import { useReadContracts } from 'wagmi'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import {
  CHAIN_ID,
  CROWDFUND_ADDRESS,
  TOKEN_ADDRESS,
  TOKEN_DECIMALS,
  TOKEN_NAME,
  TOKEN_SYMBOL,
} from '@/lib/config'

export function useTokenInfo() {
  const query = useReadContracts({
    contracts: [
      {
        address: CROWDFUND_ADDRESS,
        abi: crowdFundAbi,
        functionName: 'token',
        chainId: CHAIN_ID,
      },
      {
        address: TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: 'symbol',
        chainId: CHAIN_ID,
      },
      {
        address: TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: 'decimals',
        chainId: CHAIN_ID,
      },
      {
        address: TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: 'name',
        chainId: CHAIN_ID,
      },
    ],
    query: {
      staleTime: 300_000,
    },
  })

  const tokenResult = query.data?.[0]
  const symbolResult = query.data?.[1]
  const decimalsResult = query.data?.[2]
  const nameResult = query.data?.[3]

  const tokenAddress =
    tokenResult?.status === 'success' && typeof tokenResult.result === 'string' && isAddress(tokenResult.result)
      ? getAddress(tokenResult.result)
      : TOKEN_ADDRESS

  return {
    tokenAddress,
    symbol: symbolResult?.status === 'success' && typeof symbolResult.result === 'string' ? symbolResult.result : TOKEN_SYMBOL,
    decimals:
      decimalsResult?.status === 'success' && typeof decimalsResult.result === 'number'
        ? decimalsResult.result
        : TOKEN_DECIMALS,
    name: nameResult?.status === 'success' && typeof nameResult.result === 'string' ? nameResult.result : TOKEN_NAME,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
