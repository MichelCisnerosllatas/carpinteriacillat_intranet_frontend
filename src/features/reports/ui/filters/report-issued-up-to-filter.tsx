'use client'

import type { ReactNode } from 'react'
import { CalendarCheck, Coins } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { todayLocal } from '@/shared/lib/date'
import { CURRENCY_OPTIONS, type Currency, type DashboardFiltersValue } from '@/shared/ui/dashboard'

type Props = {
  value: DashboardFiltersValue
  onChange: (value: DashboardFiltersValue) => void
  /** Filtros específicos (cliente, vendedor...) en la misma fila. */
  children?: ReactNode
  actions?: ReactNode
}

// Filtros de Cuentas por cobrar. Es el SALDO ACTUAL (no hay historial para reconstruir saldos
// pasados), así que NO hay "desde": solo "Emitidas hasta", que limita la fecha de emisión.
export function ReportIssuedUpToFilter({ value, onChange, children, actions }: Props) {
  const today = todayLocal()

  return (
    <div className='bg-card flex flex-wrap items-end gap-3 rounded-lg border p-2.5'>
      <div className='grid w-full gap-1 sm:w-44'>
        <Label htmlFor='report-issued-up-to' className='text-muted-foreground flex items-center gap-1.5 text-xs'>
          <CalendarCheck className='h-3.5 w-3.5' /> Ventas emitidas hasta
        </Label>
        <Input
          id='report-issued-up-to'
          type='date'
          className='h-8'
          value={value.dateTo}
          max={today}
          onChange={(e) => onChange({ ...value, preset: 'custom', dateTo: e.target.value })}
        />
      </div>

      <div className='grid w-full gap-1 sm:w-40'>
        <Label className='text-muted-foreground flex items-center gap-1.5 text-xs'>
          <Coins className='h-3.5 w-3.5' /> Moneda
        </Label>
        <Select value={value.currency} onValueChange={(v) => onChange({ ...value, currency: v as Currency })}>
          <SelectTrigger size='sm' className='w-full'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURRENCY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {children}

      {actions && <div className='flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto'>{actions}</div>}
    </div>
  )
}
