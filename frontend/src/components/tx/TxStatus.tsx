import { CheckCircle2, CircleAlert, ExternalLink, LoaderCircle, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { EXPLORERS } from '@/lib/config'
import { friendlyContractError } from '@/lib/contract-errors'
import { readableError } from '@/lib/errors'
import { shortenHash } from '@/lib/format'

type TxStatusProps = {
  hash?: `0x${string}`
  isPending: boolean
  isConfirming: boolean
  isConfirmed: boolean
  error: Error | null
  pendingLabel?: string
  confirmingLabel?: string
  successMessage: ReactNode
}

export function TxStatus({
  hash,
  isPending,
  isConfirming,
  isConfirmed,
  error,
  pendingLabel = 'Confirm the transaction in your wallet',
  confirmingLabel = 'Transaction submitted. Waiting for a receipt',
  successMessage,
}: TxStatusProps) {
  const friendly = friendlyContractError(error)

  if (error && !isConfirming) {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-rose-300">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <p role="alert">{friendly ?? readableError(error)}</p>
      </div>
    )
  }

  if (isConfirmed && hash) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-start gap-2.5 rounded-lg border border-teal-400/25 bg-teal-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-teal-200"
      >
        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <div>
          <p>{successMessage}</p>
          <TxLink hash={hash} />
        </div>
      </div>
    )
  }

  if (isPending || isConfirming) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-start gap-2.5 rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5 text-xs leading-relaxed text-mist-300"
      >
        {isPending ? (
          <Wallet className="mt-0.5 size-3.5 shrink-0 text-teal-300" aria-hidden="true" />
        ) : (
          <LoaderCircle className="mt-0.5 size-3.5 shrink-0 text-teal-300 motion-safe:animate-spin" aria-hidden="true" />
        )}
        <div>
          <p>{isPending ? pendingLabel : confirmingLabel}</p>
          {hash ? <TxLink hash={hash} /> : null}
        </div>
      </div>
    )
  }

  return null
}

function TxLink({ hash }: { hash: `0x${string}` }) {
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.65rem]">
      <span className="text-mist-500">{shortenHash(hash, 5)}</span>
      <a
        href={`${EXPLORERS.etherscan}/tx/${hash}`}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
      >
        Etherscan
        <ExternalLink className="size-2.5" aria-hidden="true" />
      </a>
      <a
        href={`${EXPLORERS.blockscout}/tx/${hash}`}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
      >
        Blockscout
        <ExternalLink className="size-2.5" aria-hidden="true" />
      </a>
    </div>
  )
}
