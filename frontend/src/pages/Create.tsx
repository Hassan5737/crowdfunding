import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'

export function CreatePage() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Launch"
        title="Open a campaign"
        description="Set a goal in HSN and a window of at most 90 days. The contract validates the timing against chain time."
      />

      <div className="surface rounded-2xl p-6 sm:p-8" aria-busy="true" aria-label="Loading campaign form">
        <div className="space-y-6">
          <Skeleton className="h-11 w-full rounded-lg" />
          <div className="grid gap-5 sm:grid-cols-2">
            <Skeleton className="h-11 rounded-lg" />
            <Skeleton className="h-11 rounded-lg" />
          </div>
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-11 w-40 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
