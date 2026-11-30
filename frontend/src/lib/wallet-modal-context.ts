import { createContext } from 'react'

export type WalletModalContextValue = {
  open: () => void
}

export const WalletModalContext = createContext<WalletModalContextValue | null>(null)
