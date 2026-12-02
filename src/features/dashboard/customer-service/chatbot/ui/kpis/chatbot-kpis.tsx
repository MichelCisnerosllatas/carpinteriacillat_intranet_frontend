'use client'

import { MessageCircle, MessageCircleOff, MessagesSquare, UserRoundCheck } from 'lucide-react'
import { KpiCard } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { ChatbotKpisDto } from '../../model/chatbot.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { InfoPopover } from '@/shared/ui/info-popover'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'

type Props = {
  view: BlockView<PageBlock<ChatbotKpisDto>>
  onRetry: () => void
  period: DashboardCalendarPeriodDto | undefined
}

// KPI del chatbot. Unidad = CONVERSACIONES (no mensajes). Iniciadas = del periodo; abiertas = foto
// de hoy. "Cerradas" solo existe si el rol tiene el widget de estados (key ausente = no se monta).
// No hay reporte del chatbot: estas tarjetas no tienen ↗.
export function ChatbotKpis({ view, onRetry, period }: Props) {
  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores del chatbot' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Conversaciones iniciadas'
        icon={MessagesSquare}
        value={formatCount(block.started_count)}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <InfoPopover>Conversaciones creadas en el periodo. Una conversación tiene varios mensajes: no se suman.</InfoPopover>
          </>
        }
      />
      <KpiCard
        title='Abiertas hoy'
        icon={MessageCircle}
        value={formatCount(block.open_current.count)}
        description={block.open_current.label}
      />
      {block.closed_count !== undefined && (
        <KpiCard
          title='Cerradas'
          icon={MessageCircleOff}
          value={formatCount(block.closed_count)}
          description={`De las iniciadas en el periodo (estado actual) · Atendidas: ${formatCount(block.attended_count)}`}
        />
      )}
      <KpiCard
        title='Visitantes con contacto'
        icon={UserRoundCheck}
        value={formatPct(block.visitors_with_contact_pct, 'Sin visitantes')}
        action={<FormulaHint meta={block.meta} field='visitors_with_contact_pct' period={period} />}
        description={`${formatCount(block.visitors_with_contact)} de ${formatCount(block.visitors_new)} visitantes nuevos dejaron teléfono o email (no es venta)`}
      />
    </>
  )
}
