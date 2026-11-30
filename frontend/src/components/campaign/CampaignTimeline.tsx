import { Check, CircleDashed, ExternalLink, Flag, HandCoins, Rocket, Timer } from 'lucide-react'
import type { ReactNode } from 'react'
import { useChainClock } from '@/hooks/useChainClock'
import { cn } from '@/lib/cn'
import { EXPLORERS } from '@/lib/config'
import { formatDateTime } from '@/lib/format'
import type { Campaign } from '@/lib/campaign'

type StepState = 'done' | 'current' | 'pending'

type Step = {
  title: string
  detail: ReactNode
  state: StepState
  icon: ReactNode
}

function StepRow({ step, last }: { step: Step; last: boolean }) {
  return (
    <li className="relative flex gap-4">
      {!last ? <span className="absolute left-[0.95rem] top-9 h-[calc(100%-1rem)] w-px bg-white/8" /> : null}
      <span
        className={cn(
          'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border',
          step.state === 'done' && 'border-teal-400/30 bg-teal-400/10 text-teal-300',
          step.state === 'current' && 'border-ember-400/40 bg-ember-400/10 text-ember-300',
          step.state === 'pending' && 'border-white/10 bg-ink-900 text-mist-500',
        )}
      >
        {step.state === 'done' ? <Check className="size-3.5" aria-hidden="true" /> : step.icon}
      </span>
      <div className="min-w-0 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-mist-100">{step.title}</p>
          {step.state === 'current' ? (
            <span className="rounded-full bg-ember-400/10 px-2 py-0.5 text-[0.6rem] font-medium tracking-wide text-ember-300 uppercase">
              Now
            </span>
          ) : null}
        </div>
        <div className="mt-1 text-xs leading-relaxed text-mist-400">{step.detail}</div>
      </div>
    </li>
  )
}

type CampaignTimelineProps = {
  campaign: Campaign
  launchTimestamp?: number
  launchTx?: string
}

export function CampaignTimeline({ campaign, launchTimestamp, launchTx }: CampaignTimelineProps) {
  const { now } = useChainClock()

  const settlement =
    campaign.status === 'claimed'
      ? 'The creator claimed the pledged total. The campaign is settled.'
      : campaign.status === 'successful'
        ? 'Goal reached. The creator can claim the pledged total.'
        : campaign.status === 'failed'
          ? 'Goal missed. Backers can refund their own pledges.'
          : campaign.status === 'cancelled'
            ? 'Cancelled before the start time. No pledges were accepted.'
            : 'After this time the goal decides between a creator claim and backer refunds.'

  const steps: Step[] = [
    {
      title: 'Campaign launched',
      state: 'done',
      icon: <Rocket className="size-3.5" aria-hidden="true" />,
      detail: (
        <span>
          {launchTimestamp ? formatDateTime(launchTimestamp) : 'Recorded on-chain'}
          {launchTx ? (
            <>
              {' · '}
              <a
                href={`${EXPLORERS.etherscan}/tx/${launchTx}`}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 text-mist-300 underline-offset-4 hover:text-teal-300 hover:underline"
              >
                launch transaction
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </>
          ) : null}
        </span>
      ),
    },
    {
      title: 'Pledging opens',
      state: now < campaign.startAt ? 'current' : 'done',
      icon: <Timer className="size-3.5" aria-hidden="true" />,
      detail: formatDateTime(campaign.startAt),
    },
    {
      title: 'Deadline',
      state: now < campaign.startAt ? 'pending' : now <= campaign.endAt ? 'current' : 'done',
      icon: <Flag className="size-3.5" aria-hidden="true" />,
      detail: `${formatDateTime(campaign.endAt)} · the last moment to unpledge`,
    },
    {
      title: 'Settlement',
      state:
        campaign.status === 'upcoming' || campaign.status === 'active'
          ? 'pending'
          : campaign.status === 'cancelled'
            ? 'done'
            : 'done',
      icon: <HandCoins className="size-3.5" aria-hidden="true" />,
      detail: settlement,
    },
  ]

  return (
    <ol className="mt-6">
      {steps.map((step, index) => (
        <StepRow key={step.title} step={step} last={index === steps.length - 1} />
      ))}
    </ol>
  )
}

export function TimelinePending() {
  return (
    <div className="mt-6 flex items-center gap-2 text-sm text-mist-500">
      <CircleDashed className="size-4 motion-safe:animate-spin" aria-hidden="true" />
      Building the timeline
    </div>
  )
}
