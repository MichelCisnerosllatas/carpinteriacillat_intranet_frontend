import { Star } from 'lucide-react'
import { formatNumber } from '@/shared/ui/dashboard'
import { formatDate } from '@/features/dashboard/shared/lib/formatters'
import type { RecentTestimonyDto } from '../../model/satisfaction.dto'

// Contenido de un testimonio de la lista: nombre, ciudad, estrellas, fecha y texto.
export function TestimonyItemContent({ testimony }: { testimony: RecentTestimonyDto }) {
  return (
    <div className='min-w-0 flex-1'>
      <p className='flex flex-wrap items-center gap-x-2 text-sm font-medium'>
        {testimony.name}
        {testimony.city && <span className='text-muted-foreground text-xs font-normal'>{testimony.city}</span>}
        <span className='inline-flex items-center gap-0.5 text-xs font-normal tabular-nums'>
          <Star className='h-3 w-3 fill-current text-amber-500' aria-hidden='true' />
          {formatNumber(testimony.rating, 1)}
          <span className='sr-only'> estrellas</span>
        </span>
        <span className='text-muted-foreground text-xs font-normal'>{formatDate(testimony.created_at)}</span>
      </p>
      <p className='text-muted-foreground mt-1 text-sm break-words'>{testimony.message}</p>
    </div>
  )
}
