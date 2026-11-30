import { useContext } from 'react'
import { WalletModalContext, type WalletModalContextValue } from '@/lib/wallet-modal-context'

export function useWalletModal(): WalletModalContextValue {
  const context = useContext(WalletModalContext)

  if (!context) {
    throw new Error('useWalletModal must be used inside WalletModalProvider')
  }

  return context
}
