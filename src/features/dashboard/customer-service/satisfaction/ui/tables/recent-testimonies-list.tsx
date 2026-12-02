'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import type { TestimoniesRecentDto } from '../../model/satisfaction.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { TestimonyItemContent } from './testimony-item-content'

type Props = {
  view: BlockView<PageBlock<TestimoniesRecentDto>>
  onRetry: () => void
}

// Testimonios recientes PUBLICADOS del periodo (texto ya recortado por el backend a 280 caracteres).
// Regla de clic V6 §3: con testimonies.view cada testimonio es un enlace a su ficha (con ›);
// sin ese permiso no hay destino y no es clickeable (no hay reporte de testimonios).
export function RecentTestimoniesList({ view, onRetry }: Props) {
  const canSeeTestimonies = useCan('testimonies.view')

  return (
    <DashboardWidgetCard
      title='Testimonios recientes'
      description={(block) => `Hasta ${block.limit} testimonios publicados del periodo`}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin testimonios publicados en el periodo.'
    >
      {(block) => (
        <ul className='flex flex-col divide-y'>
          {block.items.map((testimony) => (
            <li key={testimony.id} className='py-1 first:pt-0 last:pb-0'>
              {canSeeTestimonies ? (
                <Link
                  href={`/testimony/${testimony.id}`}
                  aria-label={`Abrir testimonio de ${testimony.name}`}
                  className='hover:bg-muted/60 focus-visible:ring-ring flex items-start gap-3 rounded-md px-2 py-2 outline-none focus-visible:ring-2'
                >
                  <TestimonyItemContent testimony={testimony} />
                  <ChevronRight
                    className='text-accent-warm-foreground dark:text-primary mt-0.5 h-4 w-4 shrink-0'
                    aria-hidden='true'
                  />
                </Link>
              ) : (
                <div className='flex items-start gap-3 px-2 py-2'>
                  <TestimonyItemContent testimony={testimony} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardWidgetCard>
  )
}
