'use client'

import { Plus, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { IconButton } from '@/shared/ui/icon-button'
import { Input } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'
import {
  addInstallment,
  MAX_INSTALLMENTS,
  splitEqually,
  sumInstallments,
  type Installment,
} from '../../lib/installments'
import { formatMoney } from '../../lib/sale-pos'
import { InstallmentsGenerator } from './installments-generator'

interface InstallmentsEditorProps {
  installments: Installment[]
  /** Lo que se reparte en cuotas. */
  total: number
  currency: string
  issueDate: string
  onChange: (installments: Installment[]) => void
}

/** Lista de cuotas: monto y fecha de cada una, y abajo cuánto suman. */
export function InstallmentsEditor({
  installments,
  total,
  currency,
  issueDate,
  onChange,
}: InstallmentsEditorProps) {
  const sum = sumInstallments(installments)

  const change = (key: string, changes: Partial<Installment>) =>
    onChange(installments.map((item) => (item.key === key ? { ...item, ...changes } : item)))

  return (
    <div className="flex flex-col gap-2">
      <InstallmentsGenerator total={total} issueDate={issueDate} onGenerate={onChange} />
      {installments.map((installment, i) => (
        <div key={installment.key} className="flex items-center gap-2">
          <span className="text-muted-foreground w-14 shrink-0 text-xs">Cuota {i + 1}</span>
          <NumberInput
            value={installment.amount}
            className="min-w-0 flex-1 tabular-nums"
            aria-label={`Monto de la cuota ${i + 1}`}
            onValueChange={(value) => change(installment.key, { amount: value ?? 0 })}
          />
          <Input
            type="date"
            value={installment.dueDate}
            className="min-w-0 flex-1"
            aria-label={`Vencimiento de la cuota ${i + 1}`}
            onChange={(e) => change(installment.key, { dueDate: e.target.value })}
          />
          <IconButton
            label={`Quitar la cuota ${i + 1}`}
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
            // Siempre queda una: sin cuotas no hay crédito.
            disabled={installments.length === 1}
            onClick={() => onChange(installments.filter((item) => item.key !== installment.key))}
            icon={<Trash2 />}
          />
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={installments.length >= MAX_INSTALLMENTS}
          onClick={() => onChange(addInstallment(installments, total, issueDate))}
        >
          <Plus className="size-4" />
          Agregar cuota
        </Button>
        {installments.length > 0 && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => onChange(splitEqually(installments, total))}
          >
            Repartir en partes iguales
          </Button>
        )}
        <span
          className={cn(
            'ml-auto text-sm tabular-nums',
            sum === total
              ? 'text-teal-600 dark:text-teal-400'
              : 'text-orange-600 dark:text-orange-400'
          )}
        >
          Suman {formatMoney(sum, currency)} de {formatMoney(total, currency)}
        </span>
      </div>
    </div>
  )
}
