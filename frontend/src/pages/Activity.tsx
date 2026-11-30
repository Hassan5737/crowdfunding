import { Wallet } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'

export function ActivityPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Your activity"
        title="Pledges, refunds and campaigns"
        description="A personal view of everything your address has done on this contract."
      />
      <EmptyState
        icon={<Wallet className="size-6" aria-hidden="true" />}
        title="Connect a wallet to see your activity"
        description="Pledges, refundable campaigns and claimable totals are read from the chain for the connected address. Browsing campaigns stays open to everyone."
      />
    </div>
  )
}
