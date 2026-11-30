import { AlertTriangle, Sparkles, Wallet } from 'lucide-react'
import { useAccount } from 'wagmi'
import { buttonClasses } from '@/components/ui/button-classes'
import { Skeleton } from '@/components/ui/Skeleton'
import { useNetworkGuard } from '@/hooks/useNetworkGuard'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useAllowance, useMyPledge, useTokenBalance } from '@/hooks/useWalletToken'
import { useWalletModal } from '@/hooks/useWalletModal'
import { CHAIN_NAME } from '@/lib/config'
import { formatTokenAmount } from '@/lib/format'
import { cn } from '@/lib/cn'

function Row({ label, value, loading, emphasis }: { label: string; value: string; loading: boolean; emphasis?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/5 py-2.5 last:border-0">
      <dt className="text-xs text-mist-500">{label}</dt>
      <dd className={cn('text-right', emphasis ? 'text-sm font-medium text-mist-100' : 'text-sm text-mist-300')}>
        {loading ? <Skeleton className="ml-auto h-4 w-20" /> : <span className="font-mono">{value}</span>}
      </dd>
    </div>
  )
}

export function WalletPosition({ campaignId }: { campaignId: bigint | undefined }) {
  const { isConnected } = useAccount()
  const { open } = useWalletModal()
  const { wrongNetwork, switchToSepolia, isSwitching } = useNetworkGuard()
  const { symbol, decimals } = useTokenInfo()
  const { balance, isLoading: balanceLoading, isError: balanceError, refetch: refetchBalance } = useTokenBalance()
  const { allowance, isLoading: allowanceLoading, isError: allowanceError, refetch: refetchAllowance } = useAllowance()
  const { pledge, isLoading: pledgeLoading, isError: pledgeError, refetch: refetchPledge } = useMyPledge(campaignId)

  const readError = balanceError || allowanceError || pledgeError

  if (!isConnected) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.015] p-6">
        <div className="flex items-center gap-2 text-mist-100">
          <Wallet className="size-4 text-teal-300" aria-hidden="true" />
          <h2 className="text-lg">Your position</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-mist-400">
          Browse without a wallet. Connect one to read your pledge, {symbol} balance and allowance, and to act once the
          campaign window allows it.
        </p>
        <button type="button" onClick={open} className={buttonClasses('primary', 'md', 'mt-5 w-full')}>
          <Wallet className="size-4" aria-hidden="true" />
          Connect wallet
        </button>
        <p className="mt-3 text-center text-[0.7rem] text-mist-500">Wallet access is read-only until you sign</p>
      </div>
    )
  }

  if (wrongNetwork) {
    return (
      <div className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.05] p-6">
        <div className="flex items-center gap-2 text-rose-100">
          <AlertTriangle className="size-4 text-rose-300" aria-hidden="true" />
          <h2 className="text-lg">Wrong network</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-rose-200/80">
          Switch your wallet to {CHAIN_NAME} to read your position and enable campaign actions.
        </p>
        <button
          type="button"
          onClick={() => {
            void switchToSepolia()
          }}
          disabled={isSwitching}
          className={buttonClasses('secondary', 'md', 'mt-5 w-full border-rose-400/30 text-rose-100')}
        >
          {isSwitching ? 'Switching…' : `Switch to ${CHAIN_NAME}`}
        </button>
      </div>
    )
  }

  return (
    <div className="surface rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-mist-100">
          <Sparkles className="size-4 text-teal-300" aria-hidden="true" />
          <h2 className="text-lg">Your position</h2>
        </div>
      </div>

      <dl className="mt-4">
        <Row
          label="Your pledge"
          value={`${formatTokenAmount(pledge, decimals)} ${symbol}`}
          loading={pledgeLoading}
          emphasis
        />
        <Row label={`${symbol} balance`} value={`${formatTokenAmount(balance, decimals)} ${symbol}`} loading={balanceLoading} />
        <Row
          label="Allowance to CrowdFund"
          value={`${formatTokenAmount(allowance, decimals)} ${symbol}`}
          loading={allowanceLoading}
        />
      </dl>

      {readError ? (
        <div className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-rose-400/20 bg-rose-400/[0.05] px-3 py-2.5 text-xs leading-relaxed text-rose-200">
          <span>Some balances could not be read from Sepolia.</span>
          <button
            type="button"
            onClick={() => {
              void refetchBalance()
              void refetchAllowance()
              void refetchPledge()
            }}
            className="shrink-0 font-medium text-rose-100 underline-offset-4 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!pledgeLoading && !pledgeError && pledge === 0n ? (
        <p className="mt-4 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 text-xs leading-relaxed text-mist-500">
          No pledge recorded for this campaign yet.
        </p>
      ) : null}

      {!balanceLoading && !balanceError && balance === 0n ? (
        <p className="mt-3 rounded-lg border border-ember-400/20 bg-ember-400/[0.05] px-3 py-2.5 text-xs leading-relaxed text-ember-200/80">
          This wallet holds no {symbol}. Pledging needs {symbol}, and this app does not mint tokens.
        </p>
      ) : null}

      <p className="mt-4 text-[0.7rem] leading-relaxed text-mist-500">
        Pledging is a two-step flow: approve exactly the amount you want to pledge, then pledge. Approvals can be
        revoked in your wallet at any time.
      </p>
    </div>
  )
}
