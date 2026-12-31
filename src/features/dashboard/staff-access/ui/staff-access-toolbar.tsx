'use client'

import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { DashboardFilters } from '@/shared/ui/dashboard'
import { useStaffAccessFiltersStore } from '../lib/useStaffAccessFiltersStore'

type Props = {
  isFetching: boolean
  onRefresh: () => void
  /** Error de una recarga cuando YA había datos en pantalla (se avisa sin borrar los gráficos). */
  errorMessage?: string | null
}

// Filtros de "Accesos del personal": rango libre (desde/hasta), sin moneda ni vendedor.
export function StaffAccessToolbar({ isFetching, onRefresh, errorMessage }: Props) {
  const filters = useStaffAccessFiltersStore((state) => state.filters)
  const setFilters = useStaffAccessFiltersStore((state) => state.setFilters)

  return (
    <div className='flex flex-col gap-2'>
      <DashboardFilters
        value={filters}
        onChange={setFilters}
        showCurrency={false}
        actions={
          <IconButton
            className='size-8'
            label={isFetching ? 'Actualizando…' : 'Actualizar'}
            onClick={onRefresh}
            disabled={isFetching}
            icon={isFetching ? <Loader2 className='animate-spin' /> : <RefreshCw />}
          />
        }
      />
      {errorMessage && (
        <p className='text-destructive flex items-center gap-1.5 text-xs'>
          <AlertCircle className='h-3.5 w-3.5' /> {errorMessage} Se muestran los últimos datos cargados.
        </p>
      )}
    </div>
  )
}
