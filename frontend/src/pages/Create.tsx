import { CalendarClock, CheckCircle2, Clock, Info, LoaderCircle, Rocket, ShieldCheck, Target, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { decodeEventLog, type TransactionReceipt } from 'viem'
import { useAccount, useSimulateContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { AddressLink } from '@/components/AddressLink'
import { TxStatus } from '@/components/tx/TxStatus'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/button-classes'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tooltip } from '@/components/ui/Tooltip'
import { useChainClock } from '@/hooks/useChainClock'
import { useNetworkGuard } from '@/hooks/useNetworkGuard'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useWalletModal } from '@/hooks/useWalletModal'
import { crowdFundAbi } from '@/lib/abi/crowdfund'
import { CHAIN_ID, CROWDFUND_ADDRESS } from '@/lib/config'
import { friendlyContractError } from '@/lib/contract-errors'
import {
  formatDateTime,
  formatDuration,
  formatTokenAmount,
  fromDateTimeLocal,
  parseTokenAmount,
  toDateTimeLocal,
} from '@/lib/format'

const MAX_DURATION = 90 * 86_400
const DAY = 86_400

function launchIdFromReceipt(receipt: TransactionReceipt): bigint | undefined {
  for (const log of receipt.logs) {
    try {
      const decoded = decodeEventLog({
        abi: crowdFundAbi,
        data: log.data,
        topics: log.topics,
      })

      if (decoded.eventName === 'Launch') {
        return decoded.args.id
      }
    } catch {
      // Logs from the token or other contracts do not decode with this ABI.
    }
  }

  return undefined
}

export function CreatePage() {
  const { now } = useChainClock()
  const { symbol, decimals } = useTokenInfo()
  const { isConnected, address } = useAccount()
  const { wrongNetwork, switchToSepolia, isSwitching } = useNetworkGuard()
  const { open } = useWalletModal()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [goal, setGoal] = useState('')
  const [start, setStart] = useState(() => toDateTimeLocal(now + 600))
  const [end, setEnd] = useState(() => toDateTimeLocal(now + 600 + 30 * DAY))

  const goalValue = parseTokenAmount(goal, decimals)
  const startAt = fromDateTimeLocal(start)
  const endAt = fromDateTimeLocal(end)
  const duration = startAt !== null && endAt !== null ? endAt - startAt : null

  const errors = useMemo(() => {
    const next: { goal?: string; start?: string; end?: string } = {}

    if (goal.trim() === '') {
      next.goal = 'Enter a goal amount.'
    } else if (goalValue === null) {
      next.goal = `Enter a valid amount with at most ${decimals} decimals.`
    } else if (goalValue === 0n) {
      next.goal = 'The goal must be greater than zero.'
    }

    if (startAt === null) {
      next.start = 'Choose a start time.'
    } else if (startAt < now + 60) {
      next.start = 'Pick a start time at least a minute ahead so the transaction can land before it opens.'
    }

    if (endAt === null) {
      next.end = 'Choose a deadline.'
    } else if (startAt !== null && endAt <= startAt) {
      next.end = 'The deadline must be later than the start time.'
    } else if (startAt !== null && endAt - startAt > MAX_DURATION) {
      next.end = 'A campaign can run for at most 90 days.'
    }

    return next
  }, [goal, goalValue, startAt, endAt, now, decimals])

  const formValid = Object.keys(errors).length === 0 && goalValue !== null && startAt !== null && endAt !== null

  const simulation = useSimulateContract({
    address: CROWDFUND_ADDRESS,
    abi: crowdFundAbi,
    functionName: 'launch',
    args: [goalValue ?? 0n, startAt ?? 0, endAt ?? 0],
    chainId: CHAIN_ID,
    query: { enabled: formValid && isConnected && !wrongNetwork },
  })

  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash: write.data })

  useEffect(() => {
    if (!receipt.isSuccess || !receipt.data) {
      return
    }

    void queryClient.invalidateQueries({ queryKey: ['crowdfund'] })
    const id = launchIdFromReceipt(receipt.data)

    if (id !== undefined) {
      const timer = window.setTimeout(() => {
        void navigate(`/campaigns/${id.toString()}`)
      }, 1_400)
      return () => window.clearTimeout(timer)
    }

    const timer = window.setTimeout(() => {
      void navigate('/campaigns')
    }, 1_400)
    return () => window.clearTimeout(timer)
  }, [receipt.isSuccess, receipt.data, navigate, queryClient])

  const simulationError = simulation.error ? friendlyContractError(simulation.error) : null

  let disabledReason: string | null = null

  if (!isConnected) {
    disabledReason = 'Connect a wallet to launch a campaign.'
  } else if (wrongNetwork) {
    disabledReason = 'Switch to Ethereum Sepolia first.'
  } else if (!formValid) {
    disabledReason = 'Fix the highlighted fields first.'
  } else if (simulation.isLoading) {
    disabledReason = 'Checking the transaction with the contract.'
  } else if (simulationError) {
    disabledReason = simulationError
  } else if (!simulation.data) {
    disabledReason = 'The contract did not accept this simulation.'
  }

  const applyDuration = (days: number) => {
    const base = startAt ?? now + 600
    setEnd(toDateTimeLocal(base + days * DAY))
  }

  const durationLabel = duration !== null && duration > 0 ? formatDuration(duration) : '—'
  const durationTooLong = duration !== null && duration > MAX_DURATION

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Launch"
        title="Open a campaign"
        description="Set a goal in HSN and a window of at most 90 days. The contract validates the timing against chain time."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <Card className="p-6 sm:p-8">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (simulation.data) {
                write.writeContract(simulation.data.request)
              }
            }}
            className="space-y-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg">Campaign terms</h2>
                <Badge tone="outline">Immutable once launched</Badge>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-mist-500">
                The goal and window are written to the contract. Only campaign # and timing can be cancelled before the
                start.
              </p>
            </div>

            <Field
              label="Goal"
              hint={`${symbol}, whole or fractional`}
              suffix={symbol}
              inputMode="decimal"
              autoComplete="off"
              placeholder="10000.00"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              error={goal.trim() !== '' ? errors.goal : undefined}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Starts"
                hint="chain time"
                type="datetime-local"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                error={errors.start}
              />
              <Field
                label="Deadline"
                hint="max 90 days"
                type="datetime-local"
                value={end}
                min={start || undefined}
                onChange={(event) => setEnd(event.target.value)}
                error={errors.end}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-mist-500">Quick window:</span>
              {[7, 14, 30, 60, 90].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => applyDuration(days)}
                  className={buttonClasses(
                    'secondary',
                    'sm',
                    'h-8 border-white/8 bg-transparent px-2.5 text-xs text-mist-400 hover:text-mist-100',
                  )}
                >
                  {days}d
                </button>
              ))}
            </div>

            <div className="grid gap-3 rounded-xl border border-white/6 bg-white/[0.02] px-4 py-4 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1.5 text-[0.6rem] tracking-[0.13em] text-mist-500 uppercase">
                  <Clock className="size-3" aria-hidden="true" /> Duration
                </p>
                <p className={durationTooLong ? 'mt-1 font-mono text-sm text-rose-300' : 'mt-1 font-mono text-sm text-mist-200'}>
                  {durationLabel}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[0.6rem] tracking-[0.13em] text-mist-500 uppercase">
                  <Target className="size-3" aria-hidden="true" /> Goal
                </p>
                <p className="mt-1 font-mono text-sm text-mist-200">
                  {goalValue !== null ? `${formatTokenAmount(goalValue, decimals)} ${symbol}` : '—'}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[0.6rem] tracking-[0.13em] text-mist-500 uppercase">
                  <CalendarClock className="size-3" aria-hidden="true" /> Window
                </p>
                <p className="mt-1 font-mono text-xs leading-relaxed text-mist-300">
                  {startAt !== null && endAt !== null ? `${formatDateTime(startAt)} → ${formatDateTime(endAt)}` : '—'}
                </p>
              </div>
            </div>

            {!isConnected ? (
              <div className="rounded-xl border border-dashed border-white/12 bg-white/[0.015] p-4">
                <p className="text-sm font-medium text-mist-200">Connect a wallet to launch</p>
                <p className="mt-1 text-xs leading-relaxed text-mist-500">
                  Anyone can open a campaign on Sepolia. Launching needs Sepolia ETH for gas; no HSN is deposited.
                </p>
                <button type="button" onClick={open} className={buttonClasses('primary', 'sm', 'mt-3')}>
                  <Wallet className="size-3.5" aria-hidden="true" />
                  Connect wallet
                </button>
              </div>
            ) : wrongNetwork ? (
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-4">
                <p className="text-sm font-medium text-rose-100">Switch to Ethereum Sepolia</p>
                <p className="mt-1 text-xs leading-relaxed text-rose-200/80">
                  Campaigns live on Sepolia. Your wallet is on another network.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void switchToSepolia()
                  }}
                  disabled={isSwitching}
                  className={buttonClasses('secondary', 'sm', 'mt-3 border-rose-400/30 text-rose-100')}
                >
                  {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
                </button>
              </div>
            ) : null}

            <div>
              <Tooltip
                content={disabledReason ?? 'Launch the campaign with the selected goal and window.'}
                focusable
                className="w-full"
              >
                <span className="block w-full">
                  <button
                    type="submit"
                    disabled={!simulation.data || write.isPending || receipt.isLoading}
                    className={buttonClasses('primary', 'lg', 'w-full')}
                  >
                    {write.isPending || receipt.isLoading ? (
                      <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                    ) : (
                      <Rocket className="size-4" aria-hidden="true" />
                    )}
                    {write.isPending
                      ? 'Confirm in your wallet…'
                      : receipt.isLoading
                        ? 'Launching…'
                        : 'Launch campaign'}
                  </button>
                </span>
              </Tooltip>

              {simulationError ? <p className="mt-3 text-xs text-rose-300">{simulationError}</p> : null}

              <div className="mt-3">
                <TxStatus
                  {...(write.data ? { hash: write.data } : {})}
                  isPending={write.isPending}
                  isConfirming={receipt.isLoading}
                  isConfirmed={receipt.isSuccess}
                  error={write.error ?? receipt.error}
                  pendingLabel="Confirm the launch in your wallet"
                  confirmingLabel="Launch submitted. Waiting for a receipt"
                  successMessage={
                    <span className="inline-flex items-center gap-1.5">
                      Campaign launched
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      Taking you to its page…
                    </span>
                  }
                />
              </div>
            </div>
          </form>
        </Card>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg">How launching works</h2>
            <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-mist-400">
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-300" aria-hidden="true" />
                <span>
                  Timing is checked on-chain. The start must not be in the past and the window cannot exceed 90 days.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Rocket className="mt-0.5 size-4 shrink-0 text-teal-300" aria-hidden="true" />
                <span>
                  A launch costs only Sepolia ETH gas. The goal is a target, not an escrow deposit by the creator.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-teal-300" aria-hidden="true" />
                <span>
                  Pledgers can withdraw until the deadline. After it, the goal decides claim or refunds — forever
                  settled by the contract.
                </span>
              </li>
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg">Timing preview</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2.5">
                <dt className="text-mist-500">Chain time now</dt>
                <dd className="font-mono text-xs text-mist-300">{formatDateTime(now)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2.5">
                <dt className="text-mist-500">Opens</dt>
                <dd className="font-mono text-xs text-mist-300">{startAt !== null ? formatDateTime(startAt) : '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2.5">
                <dt className="text-mist-500">Closes</dt>
                <dd className="font-mono text-xs text-mist-300">{endAt !== null ? formatDateTime(endAt) : '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist-500">Creator</dt>
                <dd>
                  {address ? (
                    <AddressLink address={address} characters={4} className="font-mono text-xs text-mist-300" />
                  ) : (
                    <span className="text-xs text-mist-400">The signing wallet</span>
                  )}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-white/6 bg-white/[0.02] px-3 py-2.5 text-xs leading-relaxed text-mist-500">
              <Info className="mt-0.5 size-3.5 shrink-0 text-violet-300" aria-hidden="true" />
              <p>
                The creator is the wallet that signs the launch transaction. A campaign cannot be edited after it is
                on-chain, only cancelled before its start.
              </p>
            </div>
            {isConnected ? (
              <p className="mt-4 text-xs leading-relaxed text-mist-500">
                Your wallet will be recorded as the creator.{' '}
                <Link to="/campaigns" className="text-teal-300 underline-offset-4 hover:underline">
                  Browse existing campaigns
                </Link>
                .
              </p>
            ) : null}
          </Card>
        </aside>
      </div>
    </div>
  )
}
