import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'

export function CampaignDetailPage() {
  const { id } = useParams()

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pt-8 sm:px-8">
      <Link
        to="/campaigns"
        className="inline-flex items-center gap-2 text-sm text-mist-400 transition hover:text-mist-100"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All campaigns
      </Link>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-7 h-10 w-2/3" />
          <Skeleton className="mt-4 h-4 w-40" />
          <div className="mt-10 flex flex-col items-center gap-8 sm:flex-row">
            <Skeleton className="size-44 rounded-full" />
            <div className="w-full space-y-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-2 w-full rounded-full" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-20 rounded-xl" />
            ))}
          </div>
          <p className="mt-8 text-xs text-mist-500">Campaign #{id}</p>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
