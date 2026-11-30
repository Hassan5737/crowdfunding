import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '@/components/ui/button-classes'
import { EmptyState } from '@/components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-5 py-24 sm:px-8">
      <EmptyState
        icon={<Compass className="size-6" aria-hidden="true" />}
        title="This page is not on-chain"
        description="The route does not exist. Head back to the campaign ledger or open a new campaign."
        action={
          <Link to="/campaigns" className={buttonClasses('primary')}>
            Browse campaigns
          </Link>
        }
      />
    </div>
  )
}
