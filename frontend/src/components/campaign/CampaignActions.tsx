import { Ban, CircleCheck, HandCoins, LoaderCircle, RotateCcw, ShieldCheck, Undo2, Wallet } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccount, useSimulateContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { PledgePanel } from '@/components/campaign/PledgePanel'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/button-classes'
import { Card } from '@/components/ui/Card'
import { Tooltip } from '@/components/ui/Tooltip'
import { TxStatus } from '@/components/tx/TxStatus'
import { useNetworkGuard } from '@/hooks/useNetworkGuard'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useMyPledge } from '@/hooks/useWalletToken'
import { useWalletModal } from '@/hooks/useWalletModal'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import type { Campaign } from '@/lib/campaign'
import { CHAIN_ID, CROWDFUND_ADDRESS } from '@/lib/config'
import { friendlyContractError } from '@/lib/contract-errors'
import { formatDateTime, formatTokenAmount } from '@/lib/format'

function useCampaignRefresh(onSuccess: () => void) {
  const queryClient = useQueryClient()
  const onSuccessRef = useRef(onSuccess)

  useEffect(() => {
    onSuccessRef.current = onSuccess
  }, [onSuccess])

  return useCallback(() => {
    void queryClient.invalidateQueries()
    onSuccessRef.current()
  }, [queryClient])
}

type ActionProps = {
  campaign: Campaign
  onSuccess: () => void
}

function ClaimAction({ campaign, onSuccess }: ActionProps) {
  const refresh = useCampaignRefresh(onSuccess)
  const { symbol, decimals } = useTokenInfo()
  const simulation = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'claim',
    args: [campaign.id],
    chainId: CHAIN_ID,
    query: { enabled: campaign.status === 'successful' },
  })
  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash: write.data })

  useEffect(() => {
    if (receipt.isSuccess) {
      refresh()
    }
  }, [receipt.isSuccess, refresh])

  const error = simulation.error ? friendlyContractError(simulation.error) : null

  return (
    <div>
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-ember-400/30 bg-ember-400/10 text-ember-300">
          <HandCoins className="size-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg">Claim the funds</h2>
          <p className="mt-1 text-sm leading-relaxed text-mist-400">
            The goal was reached with {formatTokenAmount(campaign.pledged, decimals)} {symbol} pledged. Claiming sends
            the full pledged amount to the creator.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <Tooltip
          content={error ?? 'Only the creator can claim, only after the deadline, and only once.'}
          focusable
          className="w-full"
        >
          <span className="block w-full">
            <button
              type="button"
              disabled={!simulation.data || write.isPending}
              onClick={() => {
                if (simulation.data) {
                  write.writeContract(simulation.data.request)
                }
              }}
              className={buttonClasses('ember', 'lg', 'w-full')}
            >
              {write.isPending || receipt.isLoading ? (
                <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              ) : (
                <HandCoins className="size-4" aria-hidden="true" />
              )}
              {write.isPending || receipt.isLoading ? 'Claiming…' : 'Claim pledged funds'}
            </button>
          </span>
        </Tooltip>
      </div>

      <div className="mt-3">
        <TxStatus
          {...(write.data ? { hash: write.data } : {})}
          isPending={write.isPending}
          isConfirming={receipt.isLoading}
          isConfirmed={receipt.isSuccess}
          error={write.error ?? receipt.error}
          pendingLabel="Confirm the claim in your wallet"
          confirmingLabel="Claim submitted. Waiting for a receipt"
          successMessage={`Claimed. ${formatTokenAmount(campaign.pledged, decimals)} ${symbol} was sent to the creator.`}
        />
      </div>
    </div>
  )
}

function RefundAction({ campaign, onSuccess }: ActionProps) {
  const refresh = useCampaignRefresh(onSuccess)
  const { symbol, decimals } = useTokenInfo()
  const { pledge } = useMyPledge(campaign.id)
  const simulation = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'refund',
    args: [campaign.id],
    chainId: CHAIN_ID,
    query: { enabled: campaign.status === 'failed' && pledge > 0n },
  })
  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash: write.data })

  useEffect(() => {
    if (receipt.isSuccess) {
      refresh()
    }
  }, [receipt.isSuccess, refresh])

  const error = simulation.error ? friendlyContractError(simulation.error) : null

  if (pledge === 0n) {
    return (
      <div>
        <h2 className="text-lg">No refund available</h2>
        <p className="mt-2 text-sm leading-relaxed text-mist-400">
          The goal was missed, but this wallet holds no pledge in campaign #{campaign.id.toString()}. Refunds only cover
          a backer’s own pledge.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10 text-rose-300">
          <Undo2 className="size-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg">Refund your pledge</h2>
          <p className="mt-1 text-sm leading-relaxed text-mist-400">
            The goal was missed. Your pledge of {formatTokenAmount(pledge, decimals)} {symbol} can be returned to your
            wallet now.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <Tooltip
          content={error ?? 'Refunds open after the deadline and only when the goal was missed.'}
          focusable
          className="w-full"
        >
          <span className="block w-full">
            <button
              type="button"
              disabled={!simulation.data || write.isPending}
              onClick={() => {
                if (simulation.data) {
                  write.writeContract(simulation.data.request)
                }
              }}
              className={buttonClasses('danger', 'lg', 'w-full')}
            >
              {write.isPending || receipt.isLoading ? (
                <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              ) : (
                <Undo2 className="size-4" aria-hidden="true" />
              )}
              {write.isPending || receipt.isLoading ? 'Refunding…' : `Refund ${formatTokenAmount(pledge, decimals)} ${symbol}`}
            </button>
          </span>
        </Tooltip>
      </div>

      <div className="mt-3">
        <TxStatus
          {...(write.data ? { hash: write.data } : {})}
          isPending={write.isPending}
          isConfirming={receipt.isLoading}
          isConfirmed={receipt.isSuccess}
          error={write.error ?? receipt.error}
          pendingLabel="Confirm the refund in your wallet"
          confirmingLabel="Refund submitted. Waiting for a receipt"
          successMessage="Refund confirmed. Your HSN is back in your wallet."
        />
      </div>
    </div>
  )
}

function CancelAction({ campaign, onSuccess }: ActionProps) {
  const refresh = useCampaignRefresh(onSuccess)
  const [confirming, setConfirming] = useState(false)
  const simulation = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'cancel',
    args: [campaign.id],
    chainId: CHAIN_ID,
    query: { enabled: campaign.status === 'upcoming' },
  })
  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash: write.data })

  useEffect(() => {
    if (receipt.isSuccess) {
      refresh()
    }
  }, [receipt.isSuccess, refresh])

  const error = simulation.error ? friendlyContractError(simulation.error) : null

  return (
    <div>
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-mist-300">
          <Ban className="size-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg">Cancel this campaign</h2>
          <p className="mt-1 text-sm leading-relaxed text-mist-400">
            Pledging has not opened. Cancelling removes the campaign on-chain; the ID stays counted and is never reused.
          </p>
        </div>
      </div>

      {confirming ? (
        <div className="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/[0.05] p-3">
          <p className="text-xs leading-relaxed text-rose-200">
            This cannot be undone. Cancel campaign #{campaign.id.toString()}?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={!simulation.data || write.isPending}
              onClick={() => {
                if (simulation.data) {
                  write.writeContract(simulation.data.request)
                }
              }}
              className={buttonClasses('danger', 'sm', 'flex-1')}
            >
              {write.isPending || receipt.isLoading ? 'Cancelling…' : 'Yes, cancel'}
            </button>
            <button type="button" onClick={() => setConfirming(false)} className={buttonClasses('ghost', 'sm')}>
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <Tooltip content={error ?? 'Only the creator can cancel, and only before the start time.'} focusable className="w-full">
            <span className="block w-full">
              <button
                type="button"
                disabled={!simulation.data || write.isPending}
                onClick={() => setConfirming(true)}
                className={buttonClasses('danger', 'lg', 'w-full')}
              >
                <Ban className="size-4" aria-hidden="true" />
                Cancel campaign
              </button>
            </span>
          </Tooltip>
        </div>
      )}

      <div className="mt-3">
        <TxStatus
          {...(write.data ? { hash: write.data } : {})}
          isPending={write.isPending}
          isConfirming={receipt.isLoading}
          isConfirmed={receipt.isSuccess}
          error={write.error ?? receipt.error}
          pendingLabel="Confirm the cancellation in your wallet"
          confirmingLabel="Cancellation submitted. Waiting for a receipt"
          successMessage="Campaign cancelled."
        />
      </div>
    </div>
  )
}

function Notice({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3.5">
      <span className="mt-0.5 text-mist-400">{icon}</span>
      <div>
        <p className="text-sm font-medium text-mist-200">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-mist-500">{children}</p>
      </div>
    </div>
  )
}

export function CampaignActions({ campaign, onSuccess }: ActionProps) {
  const { address, isConnected } = useAccount()
  const { wrongNetwork, switchToSepolia, isSwitching } = useNetworkGuard()
  const { open } = useWalletModal()

  const isCreator =
    address !== undefined && address.toLowerCase() === campaign.creator.toLowerCase()

  if (!isConnected) {
    return (
      <Card className="p-6">
        <h2 className="text-lg">Campaign actions</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-mist-400">
          Connect a wallet to pledge, unpledge, claim or refund. Browsing stays available without one.
        </p>
        <button type="button" onClick={open} className={buttonClasses('primary', 'md', 'mt-4 w-full')}>
          <Wallet className="size-4" aria-hidden="true" />
          Connect wallet
        </button>
      </Card>
    )
  }

  if (wrongNetwork) {
    return (
      <Card className="p-6">
        <h2 className="text-lg">Campaign actions</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-mist-400">
          Switch to Ethereum Sepolia to enable actions for this campaign.
        </p>
        <button
          type="button"
          onClick={() => {
            void switchToSepolia()
          }}
          disabled={isSwitching}
          className={buttonClasses('secondary', 'md', 'mt-4 w-full')}
        >
          {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
        </button>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/6 pb-4">
        <h2 className="text-lg">Campaign actions</h2>
        <Badge tone={isCreator ? 'violet' : 'outline'}>
          {isCreator ? 'Creator' : 'Backer'}
        </Badge>
      </div>

      {campaign.status === 'active' ? <PledgePanel campaign={campaign} onSuccess={onSuccess} /> : null}

      {campaign.status === 'upcoming' ? (
        isCreator ? (
          <CancelAction campaign={campaign} onSuccess={onSuccess} />
        ) : (
          <Notice icon={<RotateCcw className="size-4" aria-hidden="true" />} title="Pledging has not opened">
            The window opens {formatDateTime(campaign.startAt)}. Pledges are accepted from the start time until the
            deadline.
          </Notice>
        )
      ) : null}

      {campaign.status === 'successful' ? (
        isCreator ? (
          <ClaimAction campaign={campaign} onSuccess={onSuccess} />
        ) : (
          <Notice icon={<ShieldCheck className="size-4" aria-hidden="true" />} title="Goal reached">
            The creator can claim the pledged funds after the deadline. Refunds are unavailable because the goal was
            met.
          </Notice>
        )
      ) : null}

      {campaign.status === 'failed' ? <RefundAction campaign={campaign} onSuccess={onSuccess} /> : null}

      {campaign.status === 'claimed' ? (
        <Notice icon={<CircleCheck className="size-4" aria-hidden="true" />} title="Settled">
          The creator claimed the pledged funds. This campaign pays out no further.
        </Notice>
      ) : null}

      {campaign.status === 'cancelled' ? (
        <Notice icon={<Ban className="size-4" aria-hidden="true" />} title="Cancelled">
          This campaign was cancelled before it started. Nothing can be pledged and there are no funds to claim or
          refund.
        </Notice>
      ) : null}
    </Card>
  )
}
