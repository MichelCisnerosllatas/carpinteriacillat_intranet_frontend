'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { MoneyDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import { formatAmount, formatDate } from '@/features/dashboard/shared/lib/formatters'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'

/** Fila común de "próximas a vencer" y "vencidas". `days` = días restantes o días vencida. */
export type OpportunityRow = {
  id: number
  code: string
  client_name: string
  total: MoneyDto
  issue_date: string
  due_date: string
  days: number
}

type Props = {
  rows: OpportunityRow[]
  currency: Currency
  /** Encabezado de la columna de días ("Días restantes" / "Días vencida"). */
  daysLabel: string
  /** Texto de la celda de días (ej. 0 → "Vence hoy"). */
  formatDays: (days: number) => string
}

// Tabla compacta de proformas (código, cliente, importe, emisión, vigencia y días).
// Regla de clic V6 §3: la fila abre la proforma en su módulo, SOLO con proformas.view (sin ese
// permiso no es clickeable).
export function OpportunitiesTable({ rows, currency, daysLabel, formatDays }: Props) {
  const canSeeProformas = useCan('proformas.view')

  return (
    <div className='overflow-x-auto'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Código</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead className='text-right'>Importe</TableHead>
            <TableHead>Emisión</TableHead>
            <TableHead>Vigencia</TableHead>
            <TableHead className='text-right'>{daysLabel}</TableHead>
            {canSeeProformas && (
              <TableHead className='w-10'>
                <span className='sr-only'>Abrir</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <LinkedTableRow
              key={row.id}
              href={canSeeProformas ? `/proformas/${row.id}` : undefined}
              label={`Abrir proforma ${row.code}`}
              hasLinkColumn={canSeeProformas}
            >
              <TableCell className='font-medium'>{row.code}</TableCell>
              <TableCell className='max-w-[200px] truncate' title={row.client_name}>
                {row.client_name}
              </TableCell>
              <TableCell className='text-right tabular-nums'>{formatAmount(row.total, currency)}</TableCell>
              <TableCell className='tabular-nums'>{formatDate(row.issue_date)}</TableCell>
              <TableCell className='tabular-nums'>{formatDate(row.due_date)}</TableCell>
              <TableCell className='text-right tabular-nums'>{formatDays(row.days)}</TableCell>
            </LinkedTableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
