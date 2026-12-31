'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import type { ReportOption } from '../../data/report-options'
import { ReportFilterField } from './report-filter-field'

// Radix Select no admite value="" para "Todos", así que se usa este valor especial.
const ALL = '__all__'

type Props = {
  label: string
  options: ReportOption[]
  value: string | null
  onChange: (value: string | null) => void
}

// Filtro de valor fijo (estado, método de pago, tipo de proyecto). Solo ofrece los valores
// que el backend acepta para el reporte (otro valor respondería 422).
export function ReportOptionFilter({ label, options, value, onChange }: Props) {
  return (
    <ReportFilterField label={label} className='sm:w-48'>
      <Select value={value ?? ALL} onValueChange={(next) => onChange(next === ALL ? null : next)}>
        <SelectTrigger size='sm' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </ReportFilterField>
  )
}
