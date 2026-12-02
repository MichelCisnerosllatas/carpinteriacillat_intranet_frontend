'use client'

import { HandCoins, Wallet } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { CommercialDefinitionsDto } from '../../../commercial-common.dto'
import type { CommercialCollectionsKpisDto } from '../../model/sales.dto'

type Props = {
  view: BlockView<PageBlock<CommercialCollectionsKpisDto>>
  onRetry: () => void
  currency: Currency
  definitions: CommercialDefinitionsDto | undefined
}

// Cards "Cobrado" (pagos por FECHA DE PAGO en el periodo, aunque sean de ventas anteriores) y
// "Por cobrar" (saldo ACTUAL a hoy: no depende del periodo). Las explicaciones van en la ⓘ.
// Enlaces: cobrado → reporte de pagos del periodo; por cobrar → cuentas por cobrar a hoy.
export function CollectionsKpis({ view, onRetry, currency, definitions }: Props) {
  const paymentsHref = useReportHref('pagos')
  const asOf = view.state === 'ready' ? view.block.receivable_as_of : undefined
  // Cuentas por cobrar: solo "emitidas hasta" = fecha del saldo (sin date_from).
  const receivablesHref = useReportHref('cuentas-por-cobrar', asOf ? { range: { dateFrom: asOf, dateTo: asOf } } : {})

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={2} title='Cobranza' onRetry={onRetry} />
  const { block, notice } = view
  const hasCredit = Number(block.credit_total) !== 0

  return (
    <>
      <KpiCard
        title='Cobrado'
        icon={Wallet}
        value={formatAmount(block.collected_total, currency)}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <InfoPopover label='Qué se cuenta'>
              {definitions?.collections}. Incluye pagos de ventas anteriores al periodo. No es un porcentaje de lo
              vendido.
            </InfoPopover>
          </>
        }
        footer={<ReportLink href={paymentsHref} label='Ver pagos' />}
      />
      <KpiCard
        title='Por cobrar'
        icon={HandCoins}
        value={formatAmount(block.receivable_total, currency)}
        action={
          <InfoPopover label='Qué se cuenta'>
            Saldo pendiente a hoy, sin importar el periodo elegido. {block.receivable_note}
          </InfoPopover>
        }
        description={
          <span className='flex flex-col gap-0.5'>
            <span>{formatCount(block.receivable_sales_count)} ventas con saldo</span>
            {hasCredit && (
              <span>
                Saldo a favor: {formatAmount(block.credit_total, currency)} ({formatCount(block.credit_sales_count)} ventas)
              </span>
            )}
          </span>
        }
        footer={<ReportLink href={receivablesHref} label='Ver cuentas por cobrar' />}
      />
    </>
  )
}
