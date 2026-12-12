import { Badge } from '@/shared/ui/badge'
import { cn } from '@/shared/lib/utils'
import { getVideoSourceOption } from '../../data/data'

interface VideoSourceBadgeProps {
  source: string | null | undefined
  className?: string
}

/** Badge con el proveedor del video (YouTube, Vimeo, Drive, Enlace directo, Subido). */
export function VideoSourceBadge({ source, className }: VideoSourceBadgeProps) {
  const opt = getVideoSourceOption(source)
  return <Badge variant="outline" className={cn('text-[11px]', opt.badge, className)}>{opt.label}</Badge>
}
