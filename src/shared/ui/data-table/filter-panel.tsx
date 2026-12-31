'use client'

import { Children, type ReactNode } from 'react'
import { ListFilter } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

interface DataTableFilterPanelProps {
  /** Cuántos filtros del panel están puestos (`chips.length`). */
  activeCount: number
  dateFrom: string
  dateTo: string
  onDateFromChange: (value: string) => void
  onDateToChange: (value: string) => void
  /** true mientras se pide la lista. */
  disabled?: boolean
  /** Otros filtros secundarios: cada uno con su etiqueta. Van antes de las fechas. */
  children?: ReactNode
}

/**
 * Botón "Filtros" de un listado: abre un panel con los filtros que no son de primera instancia
 * (las fechas y los que se pasen como `children`). Los filtros se aplican al elegirlos.
 * Usar junto con <DataTableFilterChips />, que muestra los que están puestos.
 */
export function DataTableFilterPanel({
  activeCount,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  disabled,
  children,
}: DataTableFilterPanelProps) {
  const hasOtherFilters = Children.toArray(children).length > 0

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn('h-8', activeCount > 0 && 'border-ring')}
        >
          <ListFilter />
          Filtros
          {activeCount > 0 && (
            <Badge className="h-4 min-w-4 rounded-full px-1 py-0 text-[10px]">{activeCount}</Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          'max-w-[calc(100vw-2rem)] p-3',
          hasOtherFilters ? 'w-[26rem]' : 'w-80',
          // Todos los selectores del panel quedan del mismo alto
          '[&_[role=combobox]]:h-8!'
        )}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 [&>*]:min-w-0">
          {children}
          {/* Las fechas siempre juntas y al final */}
          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            <label className="flex min-w-0 flex-col gap-1">
              <span className="text-xs text-muted-foreground">Fecha desde</span>
              <Input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                disabled={disabled}
                onChange={(e) => onDateFromChange(e.target.value)}
                className="h-8 px-2"
              />
            </label>
            <label className="flex min-w-0 flex-col gap-1">
              <span className="text-xs text-muted-foreground">Fecha hasta</span>
              <Input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                disabled={disabled}
                onChange={(e) => onDateToChange(e.target.value)}
                className="h-8 px-2"
              />
            </label>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
