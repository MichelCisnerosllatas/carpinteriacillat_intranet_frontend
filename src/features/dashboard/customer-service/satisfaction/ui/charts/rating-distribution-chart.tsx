'use client'

import { ChevronRight } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { TextLink } from '@/shared/ui/text-link'
import type { TestimoniesByRatingDto } from '../../model/satisfaction.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<TestimoniesByRatingDto>>
  onRetry: () => void
}

// Gráfico PRINCIPAL de Satisfacción: barras horizontales de 5 a 1 estrellas con conteo y
// porcentaje (conteo de cada valor / N × 100). No hay reporte de testimonios filtrado por
// valoración: las filas no son clickeables. Al pie, "Ir a Testimonios ›" (solo con testimonies.view).
export function RatingDistributionChart({ view, onRetry }: Props) {
  const canSeeTestimonies = useCan('testimonies.view')

  return (
    <DashboardWidgetCard
      title='Distribución de valoraciones'
      description={(block) => `${block.criteria} · ${formatCount(block.total_count)} opiniones`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct' />}
      isEmpty={(block) => block.total_count === 0}
      emptyMessage='Sin valoraciones en el periodo.'
      footer={
        canSeeTestimonies ? (
          <TextLink href='/testimony' icon={<ChevronRight />}>
            Ir a Testimonios
          </TextLink>
        ) : undefined
      }
    >
      {(block) => {
        // De 5 a 1 estrellas, aunque el backend cambie el orden.
        const items = [...block.items].sort((a, b) => b.rating - a.rating)
        return (
          <RankingBarList
            ariaLabel='Distribución de valoraciones'
            items={items.map((item) => ({
              id: String(item.rating),
              label: item.label,
              sublabel: '★'.repeat(Math.round(item.rating)),
              valueLabel: `${formatCount(item.count)} opiniones`,
              shareLabel: formatPct(item.pct),
              // La barra es el % sobre N (no relativo al mayor): así 5 barras suman el 100 %.
              barPct: item.pct ?? 0,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
