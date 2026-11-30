import { SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'

export function CampaignsPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-10 sm:px-8">
      <PageHeader
        eyebrow="Campaigns"
        title="The campaign ledger"
        description="Every campaign ever launched on this deployment, read directly from Sepolia."
      />

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" aria-hidden="true">
        <div className="flex flex-wrap gap-2">
          {['All', 'Upcoming', 'Active', 'Success', 'Failed'].map((label) => (
            <Skeleton key={label} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-lg sm:w-64" />
      </div>

      <div className="mb-4 flex items-center gap-2 text-xs text-mist-500">
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        Reading campaign state from Sepolia
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading campaigns">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="surface rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="mt-6 h-6 w-3/4" />
            <Skeleton className="mt-3 h-4 w-1/2" />
            <Skeleton className="mt-8 h-24 w-24 rounded-full" />
            <Skeleton className="mt-6 h-2 w-full rounded-full" />
            <div className="mt-5 flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
