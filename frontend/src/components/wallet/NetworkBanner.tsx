import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { buttonClasses } from '@/components/ui/button-classes'
import { useNetworkGuard } from '@/hooks/useNetworkGuard'
import { CHAIN_NAME, CHAIN_ID } from '@/lib/config'
import { readableError } from '@/lib/errors'

export function NetworkBanner() {
  const { isConnected, wrongNetwork, connectedChainName, switchToSepolia, isSwitching, error } = useNetworkGuard()

  if (!isConnected || !wrongNetwork) {
    return null
  }

  return (
    <div className="border-b border-rose-400/20 bg-rose-400/[0.07]">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-start gap-2.5">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-rose-300" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-rose-100">Wrong network</p>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-200/80">
              Your wallet is connected to {connectedChainName ?? 'another chain'}. Actions stay disabled until you switch to{' '}
              {CHAIN_NAME} ({CHAIN_ID}).
            </p>
            {error ? (
              <p className="mt-1.5 text-xs leading-relaxed text-rose-300">{readableError(error)}</p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            void switchToSepolia()
          }}
          disabled={isSwitching}
          className={buttonClasses('secondary', 'sm', 'shrink-0 border-rose-400/30 text-rose-100')}
        >
          {isSwitching ? (
            <LoaderCircle className="size-3.5 motion-safe:animate-spin" aria-hidden="true" />
          ) : null}
          {isSwitching ? 'Switching…' : `Switch to ${CHAIN_NAME}`}
        </button>
      </div>
    </div>
  )
}
