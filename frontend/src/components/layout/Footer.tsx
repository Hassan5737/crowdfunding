import { ArrowUpRight, Github, Linkedin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CROWDFUND_ADDRESS, CROWDFUND_LINKS, LINKS, TOKEN_ADDRESS, TOKEN_LINKS } from '@/lib/config'
import { shortenAddress } from '@/lib/format'
import { LogoMark } from './Logo'

function FooterLink({ href, children }: { href: string; children: string }) {
  const className =
    'group inline-flex items-center gap-1 text-sm text-mist-400 transition-colors hover:text-mist-100'

  if (href.startsWith('/')) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
      {children}
      <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
    </a>
  )
}

function LinkColumn({ title, links }: { title: string; links: Array<{ label: string; href: string }> }) {
  return (
    <div className="space-y-3">
      <h3 className="text-[0.68rem] font-medium tracking-[0.14em] text-mist-500 uppercase">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink href={link.href}>{link.label}</FooterLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/6 bg-ink-950/50">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <LogoMark />
              <span className="font-display text-lg font-semibold tracking-[-0.03em] text-mist-50">CrowdFund</span>
            </div>
            <p className="text-sm leading-relaxed text-mist-400">
              Goal-based crowdfunding in HSN on Ethereum Sepolia. Launch, pledge, claim or refund — settled by the
              contract.
            </p>
            <div className="flex items-center gap-2">
              <a
                href={LINKS.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Hassan Ahmed on GitHub"
                className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-mist-400 transition hover:border-white/25 hover:text-mist-50"
              >
                <Github className="size-4" />
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Hassan Ahmed on LinkedIn"
                className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-mist-400 transition hover:border-white/25 hover:text-mist-50"
              >
                <Linkedin className="size-4" />
              </a>
            </div>
          </div>

          <LinkColumn
            title="Explore"
            links={[
              { label: 'Campaigns', href: '/campaigns' },
              { label: 'Create a campaign', href: '/create' },
              { label: 'My activity', href: '/activity?tab=mine' },
            ]}
          />

          <LinkColumn
            title="CrowdFund"
            links={[
              { label: `Contract ${shortenAddress(CROWDFUND_ADDRESS)}`, href: CROWDFUND_LINKS.etherscan },
              { label: 'Blockscout', href: CROWDFUND_LINKS.blockscout },
              { label: 'Sourcify', href: CROWDFUND_LINKS.sourcify },
            ]}
          />

          <LinkColumn
            title="HSN token"
            links={[
              { label: `Token ${shortenAddress(TOKEN_ADDRESS)}`, href: TOKEN_LINKS.etherscan },
              { label: 'Blockscout', href: TOKEN_LINKS.blockscout },
              { label: 'Source repository', href: LINKS.tokenRepo },
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/6 pt-6 text-xs text-mist-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Hassan Ahmed. Testnet portfolio project, not audited.</p>
          <p className="font-mono tracking-wide">
            Ethereum Sepolia · chain id <span className="tabular">11155111</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
