import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ExternalLink, ShieldCheck, Wallet, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useConnect } from 'wagmi'
import { buttonClasses } from '@/components/ui/button-classes'
import { CHAIN_NAME } from '@/lib/config'
import { readableError } from '@/lib/errors'

type ConnectModalProps = {
  open: boolean
  onClose: () => void
}

export function ConnectModal({ open, onClose }: ConnectModalProps) {
  const reduced = useReducedMotion()
  const { connectAsync, connectors, isPending, error, reset } = useConnect()
  const [hasProvider] = useState(() => typeof window !== 'undefined' && 'ethereum' in window)
  const connector = connectors[0]
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const previousFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )

      if (focusable.length === 0) {
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!first || !last) {
        return
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus.current?.focus()
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) {
      reset()
    }
  }, [open, reset])

  const handleConnect = async () => {
    if (!connector) {
      return
    }

    try {
      await connectAsync({ connector })
      onClose()
    } catch {
      // The mutation exposes the error below.
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <motion.div
            className="absolute inset-0 bg-ink-950/82 backdrop-blur-sm"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            {...(reduced ? {} : { exit: { opacity: 0 } })}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-title"
            className="surface relative w-full max-w-md rounded-2xl p-6 sm:p-7"
            initial={reduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            {...(reduced ? {} : { exit: { opacity: 0, y: 12, scale: 0.98 } })}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[0.65rem] tracking-[0.16em] text-teal-300 uppercase">Wallet access</p>
                <h2 id="connect-title" className="mt-2 text-2xl">
                  Connect a wallet
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="flex size-8 items-center justify-center rounded-lg text-mist-400 transition hover:bg-white/5 hover:text-mist-100"
                aria-label="Close wallet dialog"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-mist-400">
              CrowdFund is read-only until you connect. Signing happens in your wallet; this site never sees your keys.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => {
                  void handleConnect()
                }}
                disabled={!hasProvider || isPending || !connector}
                className={buttonClasses('primary', 'lg', 'w-full justify-between')}
              >
                <span className="flex items-center gap-2.5">
                  <Wallet className="size-4" aria-hidden="true" />
                  {hasProvider ? 'Browser wallet' : 'No browser wallet found'}
                </span>
                <span className="text-xs font-normal text-ink-950/70">{isPending ? 'Connecting…' : 'MetaMask'}</span>
              </button>

              {!hasProvider ? (
                <a
                  href="https://metamask.io/download/"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center gap-1.5 text-xs text-teal-300 underline-offset-4 hover:underline"
                >
                  Install MetaMask or a compatible injected wallet
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              ) : null}
            </div>

            {error ? (
              <p className="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-rose-300" role="alert">
                {readableError(error)}
              </p>
            ) : null}

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/6 bg-white/[0.02] px-3.5 py-3 text-xs leading-relaxed text-mist-400">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-300" aria-hidden="true" />
              <p>
                This app only transacts on {CHAIN_NAME}. If your wallet is on another network, you will be asked to
                switch before any action is enabled.
              </p>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
