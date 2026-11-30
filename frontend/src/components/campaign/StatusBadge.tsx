import { Badge } from '@/components/ui/Badge'
import { STATUS_LABELS, type CampaignStatus } from '@/lib/campaign'

const tones = {
  upcoming: 'violet',
  active: 'teal',
  successful: 'ember',
  claimed: 'ember',
  failed: 'rose',
  cancelled: 'neutral',
} as const

export function StatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <Badge tone={tones[status]} dot pulse={status === 'active'}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}
