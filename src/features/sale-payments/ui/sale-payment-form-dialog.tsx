// src/features/sale-payments/ui/sale-payment-form-dialog.tsx
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Wallet } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'
import { toDateKey, todayLocal } from '@/shared/lib/date'
import { Textarea } from '@/shared/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { formatMoney, round2 } from '@/features/sales/lib/sale-pos/calculate'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { AlertError } from '@/widgets/alerts_components'
import { toastSuccess } from '@/shared/lib/toast'
import { useSalePaymentFormStore } from '../stores/useSalePaymentFormStore'
import { SALE_PAYMENT_METHODS } from '../data/data'
import type { SalePayment } from '../data/schema'

// Valores permitidos — se arman desde la constante compartida para no repetir la lista.
const METHOD_VALUES = SALE_PAYMENT_METHODS.map((m) => m.value as string)

/** `maxAmount`: lo máximo que se puede cobrar. El backend revisa lo mismo. */
const buildSchema = (maxAmount: number, currency: string) =>
  z.object({
    amount: z
      .number({ error: 'Ingrese un monto válido.' })
      .min(0.01, 'El monto debe ser mayor a 0.')
      .max(maxAmount, `El monto no puede pasar de ${formatMoney(maxAmount, currency)}.`),
    payment_date: z.string().min(1, 'La fecha del pago es requerida.'),
    // Requerido y solo de la lista fija: el backend lo valida con Rule::in (contrato §2).
    payment_method: z
      .string()
      .refine((v) => METHOD_VALUES.includes(v), 'Elige un método de pago.'),
    observation: z.string().optional(),
  })

type FormValues = z.infer<ReturnType<typeof buildSchema>>

interface SalePaymentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  saleId: number
  /** Saldo pendiente de la venta: un pago no puede superarlo. */
  balance: number
  currency: string
  /** Si se pasa, el diálogo edita este pago (PATCH) en vez de crear uno nuevo (POST). */
  editingPayment?: SalePayment | null
  /** Monto ya escrito al registrar un pago nuevo (lo que falta de una cuota). */
  initialAmount?: number
}

export function SalePaymentFormDialog({
  open,
  onOpenChange,
  saleId,
  balance,
  currency,
  editingPayment,
  initialAmount = 0,
}: SalePaymentFormDialogProps) {
  const { isSubmitting, error, fieldErrors, create, update, reset } = useSalePaymentFormStore()
  const isEdit = Boolean(editingPayment)
  // Al editar, el monto que ya tenía este pago vuelve a estar disponible.
  const maxAmount = round2(balance + (editingPayment?.amount ?? 0))

  const form = useForm<FormValues>({
    resolver: zodResolver(buildSchema(maxAmount, currency)),
    // Hoy en hora de Perú — `toISOString()` daba la fecha UTC (pasadas las 7 pm, la de mañana).
    defaultValues: { amount: 0, payment_date: todayLocal(), payment_method: '', observation: '' },
  })

  useEffect(() => {
    if (!open) return
    // Quita el error que haya quedado de un intento anterior.
    reset()
    if (editingPayment) {
      form.reset({
        amount: editingPayment.amount,
        payment_date: toDateKey(editingPayment.paymentDate),
        // Pagos antiguos pueden tener texto libre ("Contado") — si no está en la lista se deja
        // vacío para obligar a elegir uno válido al guardar.
        payment_method: METHOD_VALUES.includes(editingPayment.paymentMethod ?? '')
          ? (editingPayment.paymentMethod as string)
          : '',
        observation: editingPayment.observation ?? '',
      })
    } else {
      form.reset({ amount: initialAmount, payment_date: todayLocal(), payment_method: '', observation: '' })
    }
  }, [open, editingPayment])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const payload = {
      amount: values.amount,
      payment_date: values.payment_date,
      payment_method: values.payment_method,
      observation: values.observation || undefined,
    }

    const ok = editingPayment
      ? await update(editingPayment.id, saleId, payload)
      : await create({ sale_id: saleId, ...payload })

    if (ok) {
      toastSuccess(editingPayment ? 'Pago actualizado' : 'Pago registrado', formatMoney(values.amount, currency))
      onOpenChange(false)
    } else {
      applyApiErrors(form, useSalePaymentFormStore.getState().fieldErrors)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="size-4" />
            {isEdit ? 'Editar pago' : 'Registrar pago'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `El monto puede ser hasta ${formatMoney(maxAmount, currency)}.`
              : `Saldo pendiente: ${formatMoney(balance, currency)}.`}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Monto <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <NumberInput
                        autoFocus
                        value={field.value}
                        onBlur={field.onBlur}
                        onValueChange={(n) => field.onChange(n ?? 0)}
                      />
                    </FormControl>
                    <FormMessage />
                    {!isEdit && field.value !== maxAmount && (
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto justify-start p-0 text-xs"
                        onClick={() => form.setValue('amount', maxAmount, { shouldValidate: true })}
                      >
                        Pagar todo el saldo
                      </Button>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Fecha <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="payment_method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Método de pago <span className="text-destructive">*</span>
                  </FormLabel>
                  {/* Chips en vez de un Select: son pocas opciones y así se elige con un solo
                   * clic (o Tab + Enter con teclado). */}
                  <div className="flex flex-wrap gap-2">
                    {SALE_PAYMENT_METHODS.map((m) => (
                      <Button
                        key={m.value}
                        type="button"
                        size="sm"
                        variant={field.value === m.value ? 'default' : 'outline'}
                        aria-pressed={field.value === m.value}
                        className="h-8"
                        onClick={() => field.onChange(m.value)}
                      >
                        {m.label}
                      </Button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="observation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observación</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Observaciones opcionales" className="resize-none" rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <AlertError
                title={isEdit ? 'Error al actualizar' : 'Error al registrar'}
                message={error}
                apiError={fieldErrors ? { errors: fieldErrors } : undefined}
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} className="min-w-28">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Guardando...
                  </>
                ) : isEdit ? (
                  'Guardar cambios'
                ) : (
                  'Registrar'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
