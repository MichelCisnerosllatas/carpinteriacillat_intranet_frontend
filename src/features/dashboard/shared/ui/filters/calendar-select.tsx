'use client'

import type { ReactNode } from 'react'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { cn } from '@/shared/lib/utils'

export type CalendarSelectOption = {
  value: string
  label: string
  /** Opción visible pero no elegible (ej. un mes futuro: el backend respondería 422). */
  disabled?: boolean
}

type Props = {
  id: string
  label: ReactNode
  value: string
  options: CalendarSelectOption[]
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

// Select con etiqueta, usado por los filtros de año, mes, día y moneda del dashboard.
export function CalendarSelect({ id, label, value, options, onChange, disabled, className }: Props) {
  return (
    <div className={cn('grid w-[calc(50%-0.375rem)] gap-1 sm:w-36', className)}>
      <Label htmlFor={id} className='text-muted-foreground flex items-center gap-1.5 text-xs'>
        {label}
      </Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} size='sm' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
