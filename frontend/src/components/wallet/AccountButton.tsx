import { Check, Copy, ExternalLink, LogOut, RefreshCw, TriangleAlert, Wallet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { buttonClasses } from '@/components/ui/button-classes'
import { useNetworkGuard } from '@/hooks/useNetworkGuard'
import { useTokenBalance } from '@/hooks/useWalletToken'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useWalletModal } from '@/hooks/useWalletModal'
import { cn } from '@/lib/cn'
import { EXPLORERS } from '@/lib/config'
import { formatTokenAmount, shortenAddress } from '@/lib/format'

function AddressAvatar({ address }: { address: string }) {
  const seed = Number.parseInt(address.slice(2, 8), 16)
  const hue = seed % 360

  return (
    <span
      className="size-6 shrink-0 rounded-full border border-white/20"
      style={{
        background: `conic-gradient(from ${hue}deg, var(--color-teal-300), var(--color-violet-400), var(--color-ember-400), var(--color-teal-300))`,
      }}
      aria-hidden="true"
    />
  )
}

export function AccountButton() {
  const { address, isConnected, isConnecting, isReconnecting } = useAccount()
  const { disconnect } = useDisconnect()
  const { open } = useWalletModal()
  const { wrongNetwork, switchToSepolia, isSwitching } = useNetworkGuard()
  const { symbol, decimals } = useTokenInfo()
  const { balance } = useTokenBalance()
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!copied) {
      return
    }

    const timer = window.setTimeout(() => setCopied(false), 1_600)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (!isConnected || !address) {
    return (
      <button
        type="button"
        onClick={open}
        disabled={isConnecting || isReconnecting}
        className={buttonClasses('primary', 'sm', 'h-9')}
      >
        <Wallet className="size-3.5" aria-hidden="true" />
        {isConnecting || isReconnecting ? 'Connecting…' : 'Connect wallet'}
      </button>
    )
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((value) => !value)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        className={cn(
          buttonClasses('secondary', 'sm', 'h-9'),
          wrongNetwork && 'border-rose-400/40 bg-rose-400/10 text-rose-200',
        )}
      >
        {wrongNetwork ? (
          <TriangleAlert className="size-3.5" aria-hidden="true" />
        ) : (
          <AddressAvatar address={address} />
        )}
        <span className="font-mono text-xs">{shortenAddress(address, 4)}</span>
      </button>

      {menuOpen ? (
        <div
          role="menu"
          aria-label="Wallet menu"
          className="surface absolute right-0 top-[calc(100%+0.5rem)] z-50 w-72 rounded-xl p-2 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.9)]"
        >
          <div className="rounded-lg border border-white/6 bg-white/[0.025] px-3 py-3">
            <div className="flex items-center gap-2">
              <AddressAvatar address={address} />
              <div className="min-w-0">
                <p className="text-[0.65rem] tracking-[0.12em] text-mist-500 uppercase">Connected</p>
                <p className="truncate font-mono text-xs text-mist-200" title={address}>
                  {shortenAddress(address, 8)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-white/6 pt-3">
              <span className="text-xs text-mist-500">{symbol} balance</span>
              <span className="font-mono text-sm text-mist-100">
                {formatTokenAmount(balance, decimals)} {symbol}
              </span>
            </div>
          </div>

          {wrongNetwork ? (
            <p className="mt-2 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs leading-relaxed text-rose-300">
              Your wallet is on another network. Switch to Sepolia to act on campaigns.
            </p>
          ) : null}

          {wrongNetwork ? (
            <button
              type="button"
              role="menuitem"
              disabled={isSwitching}
              onClick={() => {
                setMenuOpen(false)
                void switchToSepolia()
              }}
              className="mt-2 flex w-full items-center gap-2.5 rounded-lg border border-teal-400/25 bg-teal-400/10 px-3 py-2 text-left text-sm font-medium text-teal-200 transition hover:bg-teal-400/15"
            >
              <RefreshCw className={isSwitching ? 'size-4 motion-safe:animate-spin' : 'size-4'} aria-hidden="true" />
              {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
            </button>
          ) : null}

          <div className="mt-2 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                void copyAddress()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-mist-300 transition hover:bg-white/5 hover:text-mist-100"
            >
              {copied ? <Check className="size-4 text-teal-300" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? 'Address copied' : 'Copy address'}
            </button>
            <a
              role="menuitem"
              href={`${EXPLORERS.etherscan}/address/${address}`}
              target="_blank"
              rel="noreferrer noopener"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-mist-300 transition hover:bg-white/5 hover:text-mist-100"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              View on Etherscan
            </a>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                disconnect()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-mist-300 transition hover:bg-white/5 hover:text-mist-100"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Disconnect
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
