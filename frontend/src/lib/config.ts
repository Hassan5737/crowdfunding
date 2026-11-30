import { getAddress, isAddress, type Address } from 'viem'
import { sepolia } from 'wagmi/chains'

const CROWDFUND_FALLBACK: Address = '0x6a1912c6c82D0a004828422B1CAB0453B5a82799'
const TOKEN_FALLBACK: Address = '0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB'

function publicAddress(value: string | undefined, fallback: Address): Address {
  if (!value) {
    return fallback
  }

  if (!isAddress(value)) {
    throw new Error(`Invalid contract address in environment: ${value}`)
  }

  return getAddress(value)
}

export const CHAIN = sepolia
export const CHAIN_ID = sepolia.id
export const CHAIN_NAME = sepolia.name
export const RPC_URL = import.meta.env.VITE_SEPOLIA_RPC_URL ?? 'https://ethereum-sepolia-rpc.publicnode.com'
export const CROWDFUND_ADDRESS = publicAddress(import.meta.env.VITE_CROWDFUND_ADDRESS, CROWDFUND_FALLBACK)
export const TOKEN_ADDRESS = publicAddress(import.meta.env.VITE_TOKEN_ADDRESS, TOKEN_FALLBACK)
export const TOKEN_SYMBOL = 'HSN'
export const TOKEN_DECIMALS = 18
export const TOKEN_NAME = 'Hassan'
export const DEPLOY_TX = '0x3b2fd20753183088769db6450b06147c65bc24ad5c6a03142ba962481861646f' as const
export const DEPLOY_BLOCK = 12_240_334n

export const EXPLORERS = {
  etherscan: 'https://sepolia.etherscan.io',
  blockscout: 'https://eth-sepolia.blockscout.com',
} as const

export const SOURCIFY_BASE = 'https://repo.sourcify.dev/contracts/full_match/11155111'

export const LINKS = {
  github: 'https://github.com/Hassan5737',
  repo: 'https://github.com/Hassan5737/crowdfunding',
  tokenRepo: 'https://github.com/Hassan5737/erc20-token-project',
  linkedin: 'https://www.linkedin.com/in/hassan-ahmed-assad/',
} as const

export function explorerAddress(base: string, address: string): string {
  return `${base}/address/${address}`
}

export function explorerTx(base: string, hash: string): string {
  return `${base}/tx/${hash}`
}

export function explorerBlock(base: string, block: bigint): string {
  return `${base}/block/${block.toString()}`
}

export function sourcifyUrl(address: string): string {
  return `${SOURCIFY_BASE}/${address}/`
}

export const DEPLOY_TX_LINK = `${EXPLORERS.etherscan}/tx/${DEPLOY_TX}`

export const CROWDFUND_LINKS = {
  etherscan: `${EXPLORERS.etherscan}/address/${CROWDFUND_ADDRESS}#code`,
  blockscout: `${EXPLORERS.blockscout}/address/${CROWDFUND_ADDRESS}?tab=contract`,
  sourcify: sourcifyUrl(CROWDFUND_ADDRESS),
} as const

export const TOKEN_LINKS = {
  etherscan: `${EXPLORERS.etherscan}/address/${TOKEN_ADDRESS}#code`,
  blockscout: `${EXPLORERS.blockscout}/address/${TOKEN_ADDRESS}?tab=contract`,
  sourcify: sourcifyUrl(TOKEN_ADDRESS),
} as const
