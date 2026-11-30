import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { AccountButton } from '../wallet/AccountButton'
import { Badge } from '../ui/Badge'
import { Logo } from './Logo'

const navigation = [
  { to: '/', label: 'Home', end: true },
  { to: '/campaigns', label: 'Campaigns', end: false },
  { to: '/create', label: 'Create', end: false },
  { to: '/activity', label: 'Activity', end: false },
] as const

function NavItem({ to, label, end, onNavigate }: { to: string; label: string; end: boolean; onNavigate?: () => void }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative rounded-md px-3 py-2 text-sm transition-colors',
          isActive ? 'text-mist-50' : 'text-mist-400 hover:text-mist-100',
        )
      }
    >
      {({ isActive }) => (
        <>
          {label}
          {isActive ? (
            <motion.span
              layoutId="nav-active"
              className="absolute inset-x-3 -bottom-px h-px bg-[linear-gradient(90deg,transparent,var(--color-teal-400),transparent)]"
            />
          ) : null}
        </>
      )}
    </NavLink>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()

  return (
    <header className="sticky top-0 z-40 border-b border-white/6 bg-ink-950/72 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <NavLink to="/" className="rounded-lg" aria-label="CrowdFund home">
          <Logo />
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navigation.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Badge tone="teal" dot pulse className="hidden sm:inline-flex">
            Sepolia
          </Badge>
          <span className="hidden font-mono text-[0.65rem] tracking-widest text-mist-500 uppercase lg:inline">
            11155111
          </span>
          <AccountButton />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-mist-200 transition hover:bg-white/[0.08] md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-navigation"
            aria-label="Primary"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            {...(reduced ? {} : { exit: { height: 0, opacity: 0 } })}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-white/6 bg-ink-950/95 md:hidden"
          >
            <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-1 px-5 py-4 sm:px-8">
              {navigation.map((item) => (
                <NavItem key={item.to} {...item} onNavigate={() => setOpen(false)} />
              ))}
              <div className="mt-3 flex items-center gap-2 border-t border-white/6 pt-4">
                <Badge tone="teal" dot>
                  Sepolia
                </Badge>
                <span className="font-mono text-[0.65rem] tracking-widest text-mist-500 uppercase">11155111</span>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
