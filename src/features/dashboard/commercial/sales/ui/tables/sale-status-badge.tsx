import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { getBadgeOption, SALE_STATUS_BADGES } from '../../lib/status-badges'

// El color sale del estado; el texto, del backend (status_label) si lo manda.
export function SaleStatusBadge({ status, label }: { status: string; label?: string }) {
  const option = getBadgeOption(SALE_STATUS_BADGES, status)
  return <Badge variant='outline' className={cn(option.badge)}>{label ?? option.label}</Badge>
}
