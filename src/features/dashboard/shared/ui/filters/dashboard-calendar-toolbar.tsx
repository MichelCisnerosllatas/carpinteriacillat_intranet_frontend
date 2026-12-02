'use client'

import { AlertCircle, CalendarDays, Coins, FilterX, Loader2, RefreshCw } from 'lucide-react'
import { SellerSelect } from '@/features/sellers'
import { BranchMultiSelect, useShowBranchFilter } from '@/features/company/branches'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import { Button } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'
import { Label } from '@/shared/ui/label'
import { CURRENCY_OPTIONS, type Currency } from '@/shared/ui/dashboard'
import { useDashboardFiltersStore } from '../../stores/useDashboardFiltersStore'
import { getMonthsWithData, getSelectableYears } from '../../lib/available-periods'
import { getDaysInMonth, isFutureDay, isFutureMonth, MONTH_NAMES, todayIso } from '../../lib/calendar'
import { useAvailablePeriods } from '../../lib/use-available-periods'
import { CalendarSelect } from './calendar-select'
import { SellerScopeLabel } from './seller-scope-label'

const ALL = 'all'

type Props = {
  /** Grupo de la página: de él salen los años y meses CON DATOS (V5 §2). */
  group: DashboardGroupKey
  isFetching: boolean
  onRefresh: () => void
  /** Error de una recarga cuando YA había datos en pantalla (se avisa sin borrar los gráficos). */
  errorMessage?: string | null
  /** Atención al cliente no tiene moneda (fuente global). */
  showCurrency?: boolean
  /** Atención al cliente no tiene sucursal. */
  showBranches?: boolean
  /**
   * false = la página solo muestra fotos ACTUALES (Oportunidades): año/mes/día no cambian nada,
   * así que no se ofrecen (sería un filtro que no se aplica).
   */
  showCalendar?: boolean
  /**
   * Filtro de vendedor: solo con view_all de la vista (sales.view_all en Comercial,
   * proformas.view_all en Proformas). undefined = la vista no usa vendedor.
   */
  seller?: {
    canFilter: boolean
    /** Texto cuando solo ve lo propio: "Mis ventas" / "Mis proformas". */
    ownLabel: string
    /** Nombre del vendedor con el que respondió el backend (`period.seller_name`). */
    appliedName?: string | null
  }
}

// Barra GLOBAL de filtros: es el ÚNICO lugar con controles de fecha (V5 §5).
//   Año  → solo años con datos + el año actual (V5 §2).
//   Mes  → solo meses con datos del año elegido (opcional: "Todo el año").
//   Día  → opcional dentro del mes ("Todo el mes"); los días futuros salen deshabilitados.
// Al cambiar el año se conserva el mes solo si también tiene datos en el año nuevo.
export function DashboardCalendarToolbar({
  group,
  isFetching,
  onRefresh,
  errorMessage,
  showCurrency = true,
  showBranches = true,
  showCalendar = true,
  seller,
}: Props) {
  const year = useDashboardFiltersStore((state) => state.year)
  const month = useDashboardFiltersStore((state) => state.month)
  const day = useDashboardFiltersStore((state) => state.day)
  const currency = useDashboardFiltersStore((state) => state.currency)
  const sellerId = useDashboardFiltersStore((state) => state.sellerId)
  const branchIds = useDashboardFiltersStore((state) => state.branchIds)
  const setYear = useDashboardFiltersStore((state) => state.setYear)
  const setMonth = useDashboardFiltersStore((state) => state.setMonth)
  const setDay = useDashboardFiltersStore((state) => state.setDay)
  const setCurrency = useDashboardFiltersStore((state) => state.setCurrency)
  const setSellerId = useDashboardFiltersStore((state) => state.setSellerId)
  const setBranchIds = useDashboardFiltersStore((state) => state.setBranchIds)
  const clearSelection = useDashboardFiltersStore((state) => state.clearSelection)
  const periods = useAvailablePeriods(group)
  // Solo si puede ver más de una sucursal (company_branches.view_all o varias asignadas).
  const showBranchFilter = useShowBranchFilter() && showBranches

  const today = todayIso()
  const yearOptions = getSelectableYears(periods.data, today).map((value) => ({
    value: String(value),
    label: String(value),
  }))

  // Meses con datos del año (sin futuros). Si el mes elegido no tiene datos (se eligió tocando
  // una barra en cero), se agrega igual para que el selector muestre lo que se está viendo.
  const monthsWithData = getMonthsWithData(periods.data, year).filter((value) => !isFutureMonth(year, value, today))
  const monthNumbers = month !== null && !monthsWithData.includes(month) ? [...monthsWithData, month].sort((a, b) => a - b) : monthsWithData
  const monthOptions = [
    { value: ALL, label: 'Todo el año' },
    ...monthNumbers.map((value) => ({ value: String(value), label: MONTH_NAMES[value - 1] ?? String(value) })),
  ]

  const dayOptions =
    month === null
      ? []
      : [
          { value: ALL, label: 'Todo el mes' },
          ...Array.from({ length: getDaysInMonth(year, month) }, (_, index) => ({
            value: String(index + 1),
            label: String(index + 1),
            disabled: isFutureDay(year, month, index + 1, today),
          })),
        ]

  // Cambiar el año: se conserva el mes solo si ese mes tiene datos en el año nuevo.
  const handleYearChange = (value: string) => {
    const nextYear = Number(value)
    const keepMonth =
      month !== null && getMonthsWithData(periods.data, nextYear).includes(month) && !isFutureMonth(nextYear, month, today)
    setYear(nextYear, keepMonth ? month : null)
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className='bg-card flex flex-wrap items-end gap-3 rounded-xl border p-3'>
        {showCalendar && (
          <CalendarSelect
            id='dashboard-year'
            label={
              <>
                <CalendarDays className='h-3.5 w-3.5' /> Año
              </>
            }
            value={String(year)}
            options={yearOptions}
            onChange={handleYearChange}
            className='sm:w-28'
          />
        )}
        {showCalendar && (
          <CalendarSelect
            id='dashboard-month'
            label='Mes'
            value={month === null ? ALL : String(month)}
            options={monthOptions}
            onChange={(value) => setMonth(value === ALL ? null : Number(value))}
          />
        )}
        {showCalendar && month !== null && (
          <CalendarSelect
            id='dashboard-day'
            label='Día'
            value={day === null ? ALL : String(day)}
            options={dayOptions}
            onChange={(value) => setDay(value === ALL ? null : Number(value))}
            className='sm:w-32'
          />
        )}

        {showCurrency && (
          <CalendarSelect
            id='dashboard-currency'
            label={
              <>
                <Coins className='h-3.5 w-3.5' /> Moneda
              </>
            }
            value={currency}
            options={CURRENCY_OPTIONS}
            onChange={(value) => setCurrency(value as Currency)}
          />
        )}

        {seller?.canFilter && (
          <div className='grid w-full gap-1.5 sm:w-56'>
            <Label className='text-muted-foreground text-xs'>Vendedor</Label>
            <SellerSelect value={sellerId} onValueChange={setSellerId} showAll />
          </div>
        )}
        {showBranchFilter && (
          <div className='grid w-full gap-1.5 sm:w-56'>
            <Label className='text-muted-foreground text-xs'>Sucursales</Label>
            <BranchMultiSelect value={branchIds} onValueChange={setBranchIds} className='h-9' />
          </div>
        )}

        <div className='flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto'>
          {showCalendar && month !== null && (
            <Button type='button' variant='outline' size='sm' onClick={clearSelection}>
              <FilterX className='h-4 w-4' /> Quitar selección
            </Button>
          )}
          <IconButton
            label={isFetching ? 'Actualizando…' : 'Actualizar'}
            onClick={onRefresh}
            disabled={isFetching}
            icon={isFetching ? <Loader2 className='animate-spin' /> : <RefreshCw />}
          />
        </div>
      </div>

      {seller && (
        <SellerScopeLabel
          canViewAll={seller.canFilter}
          sellerId={sellerId}
          sellerName={seller.appliedName}
          ownLabel={seller.ownLabel}
        />
      )}

      {errorMessage && (
        <p role='alert' className='text-destructive flex items-center gap-1.5 text-xs'>
          <AlertCircle className='h-3.5 w-3.5' /> {errorMessage}
        </p>
      )}
    </div>
  )
}
