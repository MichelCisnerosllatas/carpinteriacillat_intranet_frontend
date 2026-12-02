'use client'

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { formatNumber } from '@/shared/ui/dashboard'
import { PER_PAGE_OPTIONS } from '../../lib/report-url'

type Props = {
  page: number
  lastPage: number
  perPage: number
  disabled?: boolean
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

// Paginación del backend (page / per_page): cada página es una consulta nueva.
// Los totales globales no cambian al pasar de página; el subtotal de la página sí.
export function ReportPagination({ page, lastPage, perPage, disabled = false, onPageChange, onPerPageChange }: Props) {
  const isFirst = page <= 1
  const isLast = page >= lastPage

  return (
    <div className='flex flex-wrap items-center justify-between gap-3'>
      <div className='text-muted-foreground flex items-center gap-2 text-xs'>
        <span>Filas por página</span>
        <Select value={String(perPage)} onValueChange={(v) => onPerPageChange(Number(v))} disabled={disabled}>
          <SelectTrigger size='sm' className='w-20'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PER_PAGE_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className='flex items-center gap-1'>
        <span className='text-muted-foreground mr-2 text-xs'>
          Página {formatNumber(page)} de {formatNumber(lastPage)}
        </span>
        <IconButton label='Primera página' icon={<ChevronsLeft />} className='size-8' disabled={disabled || isFirst} onClick={() => onPageChange(1)} />
        <IconButton label='Página anterior' icon={<ChevronLeft />} className='size-8' disabled={disabled || isFirst} onClick={() => onPageChange(page - 1)} />
        <IconButton label='Página siguiente' icon={<ChevronRight />} className='size-8' disabled={disabled || isLast} onClick={() => onPageChange(page + 1)} />
        <IconButton label='Última página' icon={<ChevronsRight />} className='size-8' disabled={disabled || isLast} onClick={() => onPageChange(lastPage)} />
      </div>
    </div>
  )
}
