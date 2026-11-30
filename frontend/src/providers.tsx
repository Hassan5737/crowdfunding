import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { WagmiProvider } from 'wagmi'
import { ChainClockProvider } from './components/ChainClockProvider'
import { WalletModalProvider } from './components/wallet/WalletModalProvider'
import { wagmiConfig } from './lib/wagmi'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 12_000,
      refetchOnWindowFocus: true,
      retry: 2,
    },
  },
})

export function Providers({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <ChainClockProvider>
          <WalletModalProvider>{children}</WalletModalProvider>
        </ChainClockProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
