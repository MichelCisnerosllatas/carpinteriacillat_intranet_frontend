'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CommercialTopClientsDto } from '../../model/customers.dto'

type Props = {
  view: BlockView<PageBlock<CommercialTopClientsDto>>
  onRetry: () => void
  currency: Currency
}

/** "Cliente varios" llega con client_id null: se le da un id propio para la key de React. */
const clientRowId = (id: number | null) => (id === null ? 'cliente-varios' : String(id))

// Ranking de clientes del periodo (barras horizontales descendentes) con participación sobre el
// total vendido del periodo (no sobre el top). Regla de clic V6 §3: la fila navega a la ficha del
// cliente (con clients.view) o, si no, al reporte de ventas por cliente filtrado por su ID.
// "Cliente varios" no tiene destino: su fila no es clickeable.
export function TopClientsTable({ view, onRetry, currency }: Props) {
  const canSeeClients = useCan('clients.view')
  const buildClientsLink = useReportLinkBuilder('clientes')

  // Destino de un cliente: ficha si tiene permiso; si no, su reporte del periodo.
  const clientHref = (clientId: number | null): string | undefined => {
    if (clientId === null) return undefined
    if (canSeeClients) return `/clients/${clientId}`
    return buildClientsLink({ clientId })
  }

  return (
    <DashboardWidgetCard
      title='Principales clientes'
      description={(block) => `${block.basis}: ${formatAmount(block.sales_total, currency)}`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='share_pct' />}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin ventas a clientes en el periodo.'
    >
      {(block) => {
        const maxTotal = Math.max(...block.items.map((item) => parseAmount(item.total) ?? 0), 0)
        return (
          <RankingBarList
            ariaLabel='Principales clientes'
            items={block.items.map((item) => ({
              id: clientRowId(item.client_id),
              label: item.client_name,
              sublabel: `${formatCount(item.sales_count)} ventas`,
              valueLabel: formatAmount(item.total, currency),
              shareLabel: `${formatPct(item.share_pct)} del total vendido`,
              barPct: maxTotal > 0 ? ((parseAmount(item.total) ?? 0) / maxTotal) * 100 : 0,
              href: clientHref(item.client_id),
              linkLabel: `Abrir ${item.client_name}`,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
