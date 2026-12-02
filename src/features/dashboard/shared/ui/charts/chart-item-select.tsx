'use client'

import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

const NONE = 'none'

export type ChartItemOption = {
  value: string
  label: string
  disabled?: boolean
}

type Props = {
  id: string
  label: string
  value: string | null
  options: ChartItemOption[]
  onChange: (value: string | null) => void
  noneLabel?: string
}

// Alternativa accesible al clic sobre el gráfico (spec §10: "no simular botones sobre SVG sin
// alternativa de teclado"): el mismo elemento se puede elegir con este select.
export function ChartItemSelect({ id, label, value, options, onChange, noneLabel = 'Ninguno' }: Props) {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Label htmlFor={id} className='text-muted-foreground text-xs'>
        {label}
      </Label>
      <Select value={value ?? NONE} onValueChange={(next) => onChange(next === NONE ? null : next)}>
        <SelectTrigger id={id} size='sm' className='h-8 w-44'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{noneLabel}</SelectItem>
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
