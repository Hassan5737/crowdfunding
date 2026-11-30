import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Coins,
  HandCoins,
  ShieldCheck,
  Target,
  Undo2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { VerificationLinks } from '@/components/VerificationLinks'
import { LiveStats } from '@/components/landing/LiveStats'
import { Badge } from '@/components/ui/Badge'
import { buttonClasses } from '@/components/ui/button-classes'
import { Card, Panel } from '@/components/ui/Card'
import { Reveal } from '@/components/ui/Reveal'
import { CROWDFUND_ADDRESS, CROWDFUND_LINKS, DEPLOY_TX_LINK, TOKEN_ADDRESS, TOKEN_LINKS } from '@/lib/config'
import { shortenAddress } from '@/lib/format'

const lifecycle = [
  {
    step: '01',
    title: 'Launch',
    icon: CalendarClock,
    body: 'A creator opens a campaign with a goal, a start time and an end time. The window is capped at 90 days.',
  },
  {
    step: '02',
    title: 'Pledge',
    icon: Coins,
    body: 'Backers approve HSN to the contract, then pledge any amount while the campaign is active.',
  },
  {
    step: '03',
    title: 'Settle',
    icon: HandCoins,
    body: 'After the deadline the goal decides: the creator claims, or each backer refunds their own pledge.',
  },
]

const rules = [
  {
    icon: CalendarClock,
    title: 'A bounded window',
    body: 'A campaign cannot start in the past, cannot end before it starts, and cannot run longer than 90 days from launch.',
  },
  {
    icon: Target,
    title: 'One goal, one token',
    body: 'Every campaign settles in HSN. The funding token is fixed in the constructor as an immutable address.',
  },
  {
    icon: ShieldCheck,
    title: 'Guarded settlement',
    body: 'Claim is creator-only, after the deadline, once, and only when pledged reaches the goal. Refunds apply only to a missed goal.',
  },
]

export function LandingPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div
          className="pointer-events-none absolute -left-40 top-0 size-[34rem] rounded-full bg-teal-400/[0.07] blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 top-24 size-[30rem] rounded-full bg-violet-400/[0.09] blur-3xl"
          aria-hidden="true"
        />

        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:pt-24">
          <Reveal>
            <div className="max-w-xl">
              <Badge tone="teal" dot pulse>
                Live on Ethereum Sepolia
              </Badge>
              <h1 className="mt-6 text-[2.9rem] leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.1rem]">
                Crowdfunding that <span className="text-gradient">settles itself.</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-mist-300 sm:text-lg">
                Creators open a campaign with a goal and a deadline. Backers pledge HSN while it runs. When the window
                closes, the contract pays the creator or lets every backer take their pledge back.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/campaigns" className={buttonClasses('primary', 'lg')}>
                  Browse campaigns
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link to="/create" className={buttonClasses('secondary', 'lg')}>
                  Create a campaign
                </Link>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs text-mist-500">
                <span className="size-1.5 rounded-full bg-teal-400" aria-hidden="true" />
                Read-only browsing works without a wallet
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <Card className="relative p-6 sm:p-7">
              <div
                className="absolute inset-x-10 -top-px h-px bg-[linear-gradient(90deg,transparent,var(--color-teal-400),transparent)]"
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.65rem] tracking-[0.18em] text-mist-500 uppercase">Campaign lifecycle</p>
                  <h2 className="mt-2 text-xl">Rules enforced on-chain</h2>
                </div>
                <Badge tone="violet">HSN</Badge>
              </div>

              <ol className="relative mt-8 space-y-7">
                <div
                  className="absolute bottom-4 left-[1.15rem] top-4 w-px bg-[linear-gradient(180deg,rgb(51_230_196/0.5),rgb(143_123_255/0.16))]"
                  aria-hidden="true"
                />
                {lifecycle.map((item) => (
                  <li key={item.step} className="relative flex gap-4">
                    <div className="relative z-10 flex size-[2.3rem] shrink-0 items-center justify-center rounded-lg border border-white/10 bg-ink-850 text-teal-300">
                      <item.icon className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[0.65rem] text-mist-500">{item.step}</span>
                        <h3 className="text-[0.95rem]">{item.title}</h3>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-mist-400">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-ink-950/50 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-mist-400">
                  <Coins className="size-3.5 text-ember-400" aria-hidden="true" />
                  Funding asset
                </div>
                <a
                  href={TOKEN_LINKS.etherscan}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 font-mono text-xs text-mist-200 transition hover:text-teal-300"
                >
                  HSN · {shortenAddress(TOKEN_ADDRESS)}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              </div>
            </Card>
          </Reveal>
        </div>

        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <div className="hairline" />
          <dl className="grid grid-cols-2 gap-6 py-7 sm:grid-cols-4">
            {[
              ['Network', 'Ethereum Sepolia'],
              ['Chain id', '11155111'],
              ['Funding token', 'HSN · ERC-20'],
              ['Max duration', '90 days'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[0.65rem] tracking-[0.14em] text-mist-500 uppercase">{label}</dt>
                <dd className="mt-1.5 font-mono text-sm text-mist-200">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="hairline" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 pb-20 pt-8 sm:px-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[0.65rem] tracking-[0.18em] text-teal-300 uppercase">Live from the chain</p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">The protocol, right now.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist-400">
              Counts, pledges and statuses are read from the deployed contract. No wallet, account or cached snapshot
              required.
            </p>
          </div>
          <Link to="/campaigns" className={buttonClasses('secondary', 'sm', 'self-start')}>
            Open the ledger
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <LiveStats />
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-[0.65rem] tracking-[0.18em] text-teal-300 uppercase">Protocol rules</p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">Terms you can read in the source.</h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-mist-400">
              There is no admin override and no hidden escrow logic. Each campaign is a struct; each action is a
              function with explicit requires.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {rules.map((rule, index) => (
            <Reveal key={rule.title} delay={index * 0.08}>
              <Panel className="h-full">
                <div className="flex size-11 items-center justify-center rounded-xl border border-white/8 bg-white/[0.04] text-teal-300">
                  <rule.icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg">{rule.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-mist-400">{rule.body}</p>
              </Panel>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 pb-20 sm:px-8">
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal>
            <Panel tone="ember" className="h-full p-7 sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[0.65rem] tracking-[0.18em] text-ember-300 uppercase">
                  Goal reached
                </span>
                <Target className="size-5 text-ember-300" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl sm:text-3xl">The creator claims, once.</h3>
              <p className="mt-4 text-sm leading-relaxed text-mist-300">
                After the end time, the creator calls <code className="font-mono text-ember-300">claim</code>. The
                contract transfers the full pledged total in HSN — and marks the campaign claimed so it can never pay
                twice.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-mist-400">
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-ember-400" aria-hidden="true" />
                  Creator-only, after the deadline
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-ember-400" aria-hidden="true" />
                  Requires pledged ≥ goal
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-ember-400" aria-hidden="true" />
                  Reverts with “claimed” on a second attempt
                </li>
              </ul>
            </Panel>
          </Reveal>

          <Reveal delay={0.1}>
            <Panel tone="violet" className="h-full p-7 sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[0.65rem] tracking-[0.18em] text-violet-300 uppercase">
                  Goal missed
                </span>
                <Undo2 className="size-5 text-violet-300" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl sm:text-3xl">Every backer refills their own wallet.</h3>
              <p className="mt-4 text-sm leading-relaxed text-mist-300">
                If the deadline passes below the goal, refunds open. Each backer calls{' '}
                <code className="font-mono text-violet-300">refund</code> and receives exactly their own pledge. The
                stored campaign total shrinks with every refund.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-mist-400">
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
                  No creator claim when pledged &lt; goal
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
                  Refunds reduce the stored total
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-violet-400" aria-hidden="true" />
                  A second refund reverts with “Nothing to refund”
                </li>
              </ul>
            </Panel>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 pb-8 sm:px-8">
        <Card className="relative overflow-hidden p-7 sm:p-10">
          <div
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-violet-400/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.18em] text-mist-500 uppercase">Verified deployment</p>
              <h2 className="mt-3 text-2xl sm:text-3xl">Source published, byte-for-byte.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist-400">
                The CrowdFund contract and the HSN token are verified on three explorers. Read the code, check the
                constructor argument, or inspect every transaction.
              </p>
              <div className="mt-6 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:gap-5">
                <a
                  href={CROWDFUND_LINKS.etherscan}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-mist-200 transition hover:text-teal-300"
                >
                  <span className="size-1.5 rounded-full bg-teal-400" aria-hidden="true" />
                  {shortenAddress(CROWDFUND_ADDRESS, 6)}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
                <a
                  href={DEPLOY_TX_LINK}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-xs text-mist-500 transition hover:text-mist-200"
                >
                  View deployment transaction
                </a>
              </div>
              <VerificationLinks links={CROWDFUND_LINKS} className="mt-5" />
            </div>
            <Link to="/create" className={buttonClasses('primary', 'lg', 'w-full lg:w-auto')}>
              Open a campaign
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>
    </div>
  )
}
