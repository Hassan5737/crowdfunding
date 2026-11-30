import { ArrowDownToLine, Check, HandCoins, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { erc20Abi, formatUnits } from 'viem'
import { useSimulateContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { Button } from '@/components/ui/Button'
import { Tooltip } from '@/components/ui/Tooltip'
import { TxStatus } from '@/components/tx/TxStatus'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useAllowance, useMyPledge, useTokenBalance } from '@/hooks/useWalletToken'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import type { Campaign } from '@/lib/campaign'
import { CHAIN_ID, CROWDFUND_ADDRESS } from '@/lib/config'
import { friendlyContractError } from '@/lib/contract-errors'
import { formatTokenAmount, parseTokenAmount } from '@/lib/format'
import { cn } from '@/lib/cn'

type PledgePanelProps = {
  campaign: Campaign
  onSuccess: () => void
}

function StepBadge({ step, active, done, children }: { step: number; active: boolean; done: boolean; children: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.65rem] font-medium tracking-wide',
        done
          ? 'border-teal-400/30 bg-teal-400/10 text-teal-300'
          : active
            ? 'border-white/15 bg-white/[0.06] text-mist-100'
            : 'border-white/8 bg-transparent text-mist-500',
      )}
    >
      {done ? (
        <Check className="size-3" aria-hidden="true" />
      ) : (
        <span className="font-mono text-[0.6rem]">{step}</span>
      )}
      {children}
    </span>
  )
}

export function PledgePanel({ campaign, onSuccess }: PledgePanelProps) {
  const { symbol, decimals, tokenAddress } = useTokenInfo()
  const { balance, isLoading: balanceLoading, refetch: refetchBalance } = useTokenBalance()
  const { allowance, refetch: refetchAllowance } = useAllowance()
  const { pledge, refetch: refetchPledge } = useMyPledge(campaign.id)
  const queryClient = useQueryClient()

  const [amount, setAmount] = useState('')
  const [unpledgeAmount, setUnpledgeAmount] = useState('')

  const parsed = parseTokenAmount(amount, decimals)
  const exceedsBalance = parsed !== null && parsed > balance
  const needsApproval = parsed !== null && parsed > allowance
  const amountValid = parsed !== null && parsed > 0n && !exceedsBalance

  const parsedUnpledge = parseTokenAmount(unpledgeAmount, decimals)
  const unpledgeValid = parsedUnpledge !== null && parsedUnpledge > 0n && parsedUnpledge <= pledge

  const approveSim = useSimulateContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [CROWDFUND_ADDRESS, parsed ?? 0n],
    chainId: CHAIN_ID,
    query: { enabled: amountValid && needsApproval },
  })

  const pledgeSim = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'pledge',
    args: [campaign.id, parsed ?? 0n],
    chainId: CHAIN_ID,
    query: { enabled: amountValid && !needsApproval },
  })

  const unpledgeSim = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'unpledge',
    args: [campaign.id, parsedUnpledge ?? 0n],
    chainId: CHAIN_ID,
    query: { enabled: unpledgeValid },
  })

  const approveWrite = useWriteContract()
  const approveReceipt = useWaitForTransactionReceipt({ hash: approveWrite.data })
  const pledgeWrite = useWriteContract()
  const pledgeReceipt = useWaitForTransactionReceipt({ hash: pledgeWrite.data })
  const unpledgeWrite = useWriteContract()
  const unpledgeReceipt = useWaitForTransactionReceipt({ hash: unpledgeWrite.data })

  const handledReceipts = useRef(new Set<string>())

  useEffect(() => {
    const hash = approveWrite.data

    if (!approveReceipt.isSuccess || !hash || handledReceipts.current.has(hash)) {
      return
    }

    handledReceipts.current.add(hash)
    void refetchAllowance()
    void refetchBalance()
  }, [approveReceipt.isSuccess, approveWrite.data, refetchAllowance, refetchBalance])

  useEffect(() => {
    const hash = pledgeWrite.data

    if (!pledgeReceipt.isSuccess || !hash || handledReceipts.current.has(hash)) {
      return
    }

    handledReceipts.current.add(hash)
    void refetchPledge()
    void refetchBalance()
    void refetchAllowance()
    void queryClient.invalidateQueries()
    onSuccess()
  }, [pledgeReceipt.isSuccess, pledgeWrite.data, refetchAllowance, refetchBalance, refetchPledge, queryClient, onSuccess])

  useEffect(() => {
    const hash = unpledgeWrite.data

    if (!unpledgeReceipt.isSuccess || !hash || handledReceipts.current.has(hash)) {
      return
    }

    handledReceipts.current.add(hash)
    void refetchPledge()
    void refetchBalance()
    void queryClient.invalidateQueries()
    onSuccess()
  }, [unpledgeReceipt.isSuccess, unpledgeWrite.data, refetchBalance, refetchPledge, queryClient, onSuccess])

  const resetWrites = () => {
    approveWrite.reset()
    pledgeWrite.reset()
    unpledgeWrite.reset()
  }

  const onAmountChange = (value: string) => {
    setAmount(value)
    resetWrites()
  }

  const approveError = approveSim.error ? friendlyContractError(approveSim.error) : null
  const pledgeError = pledgeSim.error ? friendlyContractError(pledgeSim.error) : null
  const unpledgeError = unpledgeSim.error ? friendlyContractError(unpledgeSim.error) : null

  const amountLabel = parsed !== null && parsed > 0n ? formatTokenAmount(parsed, decimals) : ''

  let disabledReason: string | null = null

  if (amount.trim() === '') {
    disabledReason = 'Enter an amount to pledge.'
  } else if (parsed === null || parsed === 0n) {
    disabledReason = `Enter a positive amount with at most ${decimals} decimals.`
  } else if (exceedsBalance) {
    disabledReason = 'This amount is higher than your HSN balance.'
  } else if (balanceLoading) {
    disabledReason = 'Reading your HSN balance.'
  } else if (needsApproval && approveSim.isLoading) {
    disabledReason = 'Checking the approval with the contract.'
  } else if (needsApproval && approveError) {
    disabledReason = approveError
  } else if (!needsApproval && pledgeSim.isLoading) {
    disabledReason = 'Checking the pledge with the contract.'
  } else if (!needsApproval && pledgeError) {
    disabledReason = pledgeError
  }

  const canApprove = amountValid && needsApproval && Boolean(approveSim.data) && !approveWrite.isPending
  const canPledge = amountValid && !needsApproval && Boolean(pledgeSim.data) && !pledgeWrite.isPending

  const approveAction = () => {
    if (approveSim.data) {
      approveWrite.writeContract(approveSim.data.request)
    }
  }

  const pledgeAction = () => {
    if (pledgeSim.data) {
      pledgeWrite.writeContract(pledgeSim.data.request)
    }
  }

  const unpledgeAction = () => {
    if (unpledgeSim.data) {
      unpledgeWrite.writeContract(unpledgeSim.data.request)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg">Back this campaign</h2>
          <div className="flex items-center gap-1.5">
            <StepBadge step={1} active={needsApproval} done={!needsApproval && allowance > 0n}>
              Approve
            </StepBadge>
            <StepBadge step={2} active={!needsApproval} done={false}>
              Pledge
            </StepBadge>
          </div>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-mist-500">
          Pledges are held by the contract. If the goal is missed, you refund your own pledge after the deadline.
        </p>

        <div className="mt-4 space-y-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="pledge-amount" className="text-sm font-medium text-mist-100">
              Amount
            </label>
            <span className="text-xs text-mist-500">
              Balance: {balanceLoading ? '…' : `${formatTokenAmount(balance, decimals)} ${symbol}`}
            </span>
          </div>
          <div className="relative">
            <input
              id="pledge-amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              onChange={(event) => onAmountChange(event.target.value)}
              aria-describedby={disabledReason ? 'pledge-amount-hint' : undefined}
              className={cn(
                'h-12 w-full rounded-lg border border-white/10 bg-ink-900/80 px-3.5 pr-24 font-mono text-base text-mist-50 tabular',
                'placeholder:text-mist-500/60 transition focus:border-teal-400/50 focus:bg-ink-900 focus:outline-none focus:ring-2 focus:ring-teal-400/15',
                (parsed === null && amount.trim() !== '') || exceedsBalance
                  ? 'border-rose-400/50 focus:border-rose-400/60 focus:ring-rose-400/15'
                  : undefined,
              )}
            />
            <div className="absolute inset-y-0 right-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAmountChange(formatUnits(balance, decimals))}
                disabled={balance === 0n || balanceLoading}
                className="rounded px-1.5 py-1 text-[0.65rem] font-medium tracking-wide text-teal-300 uppercase transition hover:bg-teal-400/10 disabled:opacity-40"
              >
                Max
              </button>
              <span className="text-xs font-medium text-mist-500">{symbol}</span>
            </div>
          </div>
          {amount.trim() !== '' && parsed === null ? (
            <p className="text-xs text-rose-300">Enter a valid amount with at most {decimals} decimals.</p>
          ) : null}
          {exceedsBalance ? <p className="text-xs text-rose-300">Amount exceeds your HSN balance.</p> : null}
          {amountValid && needsApproval ? (
            <p className="text-xs text-mist-500">
              One approval for {amountLabel} {symbol}, then the pledge transaction. Approvals are exact, never unlimited.
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          {needsApproval ? (
            <Tooltip content={disabledReason ?? 'Approve the exact amount first.'} focusable className="w-full">
              <span className="block w-full">
                <Button
                  onClick={approveAction}
                  disabled={!canApprove}
                  loading={approveWrite.isPending || approveReceipt.isLoading}
                  className="w-full"
                >
                  {approveWrite.isPending || approveReceipt.isLoading ? (
                    'Approving…'
                  ) : (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      Approve {amountLabel} {symbol}
                    </>
                  )}
                </Button>
              </span>
            </Tooltip>
          ) : (
            <Tooltip content={disabledReason ?? 'Pledge this amount.'} focusable className="w-full">
              <span className="block w-full">
                <Button
                  onClick={pledgeAction}
                  disabled={!canPledge}
                  loading={pledgeWrite.isPending || pledgeReceipt.isLoading}
                  className="w-full"
                >
                  {pledgeWrite.isPending || pledgeReceipt.isLoading ? (
                    'Pledging…'
                  ) : (
                    <>
                      <HandCoins className="size-4" aria-hidden="true" />
                      Pledge {amountLabel || 'HSN'}
                      {amountLabel ? ` ${symbol}` : ''}
                    </>
                  )}
                </Button>
              </span>
            </Tooltip>
          )}
        </div>

        {pledgeError && !needsApproval ? <p className="mt-3 text-xs text-rose-300">{pledgeError}</p> : null}
        {approveError && needsApproval ? <p className="mt-3 text-xs text-rose-300">{approveError}</p> : null}

        <div className="mt-4 space-y-3">
          <TxStatus
            {...(approveWrite.data ? { hash: approveWrite.data } : {})}
            isPending={approveWrite.isPending}
            isConfirming={approveReceipt.isLoading}
            isConfirmed={approveReceipt.isSuccess}
            error={approveWrite.error ?? approveReceipt.error}
            pendingLabel="Confirm the approval in your wallet"
            confirmingLabel="Approval submitted. Waiting for a receipt"
            successMessage={`Approved ${amountLabel} ${symbol}. Now pledge it.`}
          />
          <TxStatus
            {...(pledgeWrite.data ? { hash: pledgeWrite.data } : {})}
            isPending={pledgeWrite.isPending}
            isConfirming={pledgeReceipt.isLoading}
            isConfirmed={pledgeReceipt.isSuccess}
            error={pledgeWrite.error ?? pledgeReceipt.error}
            pendingLabel="Confirm the pledge in your wallet"
            confirmingLabel="Pledge submitted. Waiting for a receipt"
            successMessage={`Pledge confirmed. Your position is now ${formatTokenAmount(pledge, decimals)} ${symbol}.`}
          />
        </div>
      </div>

      {pledge > 0n ? (
        <div className="border-t border-white/8 pt-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-medium text-mist-100">
              <ArrowDownToLine className="size-4 text-mist-400" aria-hidden="true" />
              Unpledge
            </h3>
            <span className="text-xs text-mist-500">
              Your pledge: <span className="font-mono text-mist-300">{formatTokenAmount(pledge, decimals)} {symbol}</span>
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-mist-500">
            Withdraw part or all of your pledge while the campaign is open. The deadline is the last moment to unpledge.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <input
                aria-label={`Amount of ${symbol} to unpledge`}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                value={unpledgeAmount}
                onChange={(event) => {
                  setUnpledgeAmount(event.target.value)
                  unpledgeWrite.reset()
                }}
                className="h-10 w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 pr-16 font-mono text-sm text-mist-50 tabular placeholder:text-mist-500/60 focus:border-teal-400/50 focus:outline-none focus:ring-2 focus:ring-teal-400/15"
              />
              <button
                type="button"
                onClick={() => setUnpledgeAmount(formatUnits(pledge, decimals))}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-1 text-[0.65rem] font-medium tracking-wide text-teal-300 uppercase transition hover:bg-teal-400/10"
              >
                Max
              </button>
            </div>
            <Tooltip
              content={
                unpledgeError ??
                (parsedUnpledge !== null && parsedUnpledge > pledge
                  ? 'You cannot unpledge more than your current pledge.'
                  : 'Enter an amount up to your pledge.')
              }
              focusable
            >
              <span className="block">
                <Button
                  variant="secondary"
                  onClick={unpledgeAction}
                  disabled={!unpledgeValid || !unpledgeSim.data || unpledgeWrite.isPending}
                  loading={unpledgeWrite.isPending || unpledgeReceipt.isLoading}
                  className="w-full sm:w-auto"
                >
                  {unpledgeWrite.isPending || unpledgeReceipt.isLoading ? (
                    <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                  ) : null}
                  Unpledge
                </Button>
              </span>
            </Tooltip>
          </div>
          {unpledgeSim.isLoading && unpledgeValid ? (
            <p className="mt-2 text-xs text-mist-500">Checking the unpledge with the contract…</p>
          ) : null}
          {unpledgeError ? <p className="mt-2 text-xs text-rose-300">{unpledgeError}</p> : null}
          <div className="mt-3">
            <TxStatus
              {...(unpledgeWrite.data ? { hash: unpledgeWrite.data } : {})}
              isPending={unpledgeWrite.isPending}
              isConfirming={unpledgeReceipt.isLoading}
              isConfirmed={unpledgeReceipt.isSuccess}
              error={unpledgeWrite.error ?? unpledgeReceipt.error}
              pendingLabel="Confirm the unpledge in your wallet"
              confirmingLabel="Unpledge submitted. Waiting for a receipt"
              successMessage="Unpledge confirmed. Your HSN is back in your wallet."
            />
          </div>
        </div>
      ) : null}

      <p className="border-t border-white/6 pt-4 text-[0.7rem] leading-relaxed text-mist-500">
        Funding asset:{' '}
        <a
          href={`https://sepolia.etherscan.io/address/${tokenAddress}`}
          target="_blank"
          rel="noreferrer noopener"
          className="font-mono text-mist-400 underline-offset-4 hover:text-teal-300 hover:underline"
        >
          {symbol} on Sepolia
        </a>
        . Every write is simulated first; simulate failures show here before any wallet prompt.
      </p>
    </div>
  )
}
