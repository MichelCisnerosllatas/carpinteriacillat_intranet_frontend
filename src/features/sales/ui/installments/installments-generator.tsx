'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { NumberInput } from '@/shared/ui/number-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { generateInstallments, MAX_INSTALLMENTS, type Installment } from '../../lib/installments'

const INTERVALS = [7, 15, 30]

interface InstallmentsGeneratorProps {
  /** Lo que se reparte en cuotas. */
  total: number
  issueDate: string
  onGenerate: (installments: Installment[]) => void
}

/** "Generar [3] cuotas cada [30 días]": reemplaza la lista por cuotas iguales. */
export function InstallmentsGenerator({
  total,
  issueDate,
  onGenerate,
}: InstallmentsGeneratorProps) {
  const [count, setCount] = useState<number | null>(3)
  const [days, setDays] = useState(30)
  const isValid = count !== null && count >= 1 && count <= MAX_INSTALLMENTS

  return (
    <div className="bg-muted/40 flex flex-wrap items-center gap-2 rounded-md px-3 py-2 text-sm">
      <NumberInput
        value={count}
        decimals={0}
        className="bg-background w-16"
        aria-label="Número de cuotas"
        onValueChange={setCount}
      />
      <span>cuotas cada</span>
      <Select value={String(days)} onValueChange={(value) => setDays(Number(value))}>
        <SelectTrigger className="bg-background w-28" aria-label="Cada cuántos días">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {INTERVALS.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option} días
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        size="sm"
        className="ml-auto"
        disabled={!isValid || !issueDate}
        onClick={() => isValid && onGenerate(generateInstallments(count, days, total, issueDate))}
      >
        Generar cuotas
      </Button>
    </div>
  )
}
