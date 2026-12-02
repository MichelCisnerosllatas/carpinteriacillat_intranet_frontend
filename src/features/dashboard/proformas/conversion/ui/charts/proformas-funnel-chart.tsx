'use client'

import { AlertTriangle } from 'lucide-react'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { clampPercent } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder, type ProformaReportStage } from '@/features/dashboard/shared/lib/use-report-href'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ProformasFunnelDto, ProformasFunnelStageKey } from '../../model/conversion.dto'

type Props = {
  view: BlockView<PageBlock<ProformasFunnelDto>>
  onRetry: () => void
}

/** Etapa del embudo → `stage` del reporte de proformas (V4 §9). Emitidas = sin stage. */
const STAGE_FILTER: Record<ProformasFunnelStageKey, ProformaReportStage | null> = {
  EMITIDAS: null,
  ACEPTADAS_O_CONVERTIDAS: 'accepted_or_converted',
  CONVERTIDAS_CON_VENTA: 'converted_with_sale',
}

// Embudo de hitos COMPROBADOS como barras decrecientes, cada una con su DENOMINADOR explícito
// ("24 · 48 % de 50 emitidas"). Si los estados son inconsistentes (is_consistent: false) no se
// fuerza la forma de embudo: se muestran las cifras como distribución, con el aviso.
// Regla de clic V6 §3: la fila abre el reporte de proformas con el `stage` equivalente.
export function ProformasFunnelChart({ view, onRetry }: Props) {
  const buildProformasLink = useReportLinkBuilder('proformas')

  return (
    <DashboardWidgetCard
      title='Embudo de proformas'
      description={(block) => block.base}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='pct_of_issued' />}
    >
      {(block) => {
        const issued = block.stages.find((stage) => stage.stage === 'EMITIDAS')?.count ?? 0
        return (
          <>
            {!block.is_consistent && (
              <p role='status' className='mb-3 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300'>
                <AlertTriangle className='h-3.5 w-3.5' /> Dato inconsistente: se muestran las cifras por estado, no un embudo.
              </p>
            )}
            <RankingBarList
              ariaLabel='Etapas del embudo'
              items={block.stages.map((stage) => ({
                id: stage.stage,
                label: stage.label,
                sublabel:
                  stage.pct_of_accepted !== null
                    ? `${formatPct(stage.pct_of_accepted)} de las aceptadas o convertidas`
                    : undefined,
                valueLabel: formatCount(stage.count),
                shareLabel: `${formatPct(stage.pct_of_issued, 'Sin base')} de ${formatCount(issued)} emitidas`,
                // Datos inconsistentes: barras llenas (no se dibuja un embudo falso).
                barPct: clampPercent(block.is_consistent ? stage.pct_of_issued : 100),
                href: buildProformasLink({ stage: STAGE_FILTER[stage.stage] }),
                linkLabel: `Ver proformas: ${stage.label.toLowerCase()}`,
              }))}
            />
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
