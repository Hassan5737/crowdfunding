import { useMemo, useState, type ReactNode } from 'react'
import { ConnectModal } from './ConnectModal'
import { WalletModalContext } from '@/lib/wallet-modal-context'

export function WalletModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const value = useMemo(
    () => ({
      open: () => setIsOpen(true),
    }),
    [],
  )

  return (
    <WalletModalContext.Provider value={value}>
      {children}
      <ConnectModal open={isOpen} onClose={() => setIsOpen(false)} />
    </WalletModalContext.Provider>
  )
}
