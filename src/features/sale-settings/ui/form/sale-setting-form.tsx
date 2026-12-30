// src/features/sale-settings/ui/form/sale-setting-form.tsx
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Lock } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { NumberInput } from '@/shared/ui/number-input'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Switch } from '@/shared/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'

import { swalConfirm, swalSuccess } from '@/shared/lib/swal'
import { toastError } from '@/shared/lib/toast'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { AlertError } from '@/widgets/alerts_components'

import { useSaleSettingStore } from '../../stores/useSaleSettingStore'
import { useCan } from '@/features/auth/hooks/usePermission'

const schema = z.object({
  igv_rate: z
    .number({ error: 'Ingrese una tasa de IGV válida.' })
    .min(0, 'La tasa de IGV no puede ser negativa.')
    .max(100, 'La tasa de IGV no puede superar 100.'),
  igv_enabled_default: z.boolean(),
  billing_auto_send: z.boolean(),
  igv_exempt_type: z.enum(['exonerado', 'inafecto']),
  billing_allow_pending_balance: z.boolean(),
  status: z.number(),
})

type FormValues = z.infer<typeof schema>

const DEFAULT_VALUES: FormValues = {
  igv_rate: 18,
  igv_enabled_default: true,
  billing_auto_send: false,
  igv_exempt_type: 'exonerado',
  billing_allow_pending_balance: false,
  status: 1,
}

export function SaleSettingForm() {
  const { data, isLoading, message, update } = useSaleSettingStore()
  // Sin permiso de editar, el formulario queda en solo lectura (ver ROLES_Y_PERMISOS.md)
  const canUpdate = useCan('sale_settings.update')

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (!data) return

    form.reset({
      igv_rate: data.igvRate,
      igv_enabled_default: data.igvEnabledDefaultBool,
      billing_auto_send: data.billingAutoSend,
      igv_exempt_type: data.igvExemptType,
      billing_allow_pending_balance: data.billingAllowPendingBalance,
      status: data.statusValue,
    })
  }, [data, form])

  const isSubmitting = isLoading
  // Campos bloqueados mientras guarda o si no puede editar
  const isLocked = isSubmitting || !canUpdate

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: '¿Guardar cambios?',
      text: 'Se actualizará la configuración de ventas.',
      confirmText: 'Sí, guardar',
      cancelText: 'Cancelar',
    })

    if (!confirmed) return

    const payload = {
      igv_rate: values.igv_rate.toFixed(2),
      igv_enabled_default: values.igv_enabled_default ? 1 : 0,
      billing_auto_send: values.billing_auto_send ? 1 : 0,
      igv_exempt_type: values.igv_exempt_type,
      billing_allow_pending_balance: values.billing_allow_pending_balance ? 1 : 0,
      status: values.status,
    }

    const success = await update(payload)
    if (!success) {
      const errorMessage = useSaleSettingStore.getState().message ?? 'No se pudo guardar la configuración.'
      toastError('Error', errorMessage)
      return
    }

    await swalSuccess('Actualizado', 'La configuración de ventas fue guardada.')
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto w-full max-w-3xl space-y-5 pb-6">
        <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-md">
          <CardHeader className="border-b">
            <CardTitle className="text-base font-semibold">Configuración de Ventas</CardTitle>
            {!canUpdate && (
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <Lock className="size-3.5" />
                Solo lectura: no tienes permiso para editar
              </p>
            )}
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="igv_rate"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-1.5">
                    <FormLabel>
                      Tasa de IGV (%)
                      <span className="text-destructive ml-1">*</span>
                    </FormLabel>
                    <InfoTooltip text="Porcentaje que se suma al precio. Para enviar a SUNAT debe ser 18: el servicio de facturación no acepta otra tasa." />
                  </div>
                  <FormControl>
                    <NumberInput
                      placeholder="18.00"
                      disabled={isLocked}
                      value={field.value}
                      onBlur={field.onBlur}
                      onValueChange={(n) => field.onChange(n ?? 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select
                    value={String(field.value)}
                    onValueChange={(value) => field.onChange(Number(value))}
                    disabled={isLocked}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ENTITY_STATES.map((state) => (
                        <SelectItem key={state.value} value={String(state.value)}>
                          {state.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="igv_enabled_default"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3 md:col-span-2">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <FormLabel className="text-sm">IGV activado por defecto</FormLabel>
                      <InfoTooltip text="Si está activado, las ventas nuevas suman el IGV. Si está desactivado, no lo suman y ante SUNAT se declaran como exoneradas o inafectas, según lo que elijas abajo." />
                    </div>
                    <FormDescription>
                      Valor inicial de &quot;incluye IGV&quot; al crear una nueva venta.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLocked}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-md">
          <CardHeader className="border-b">
            <CardTitle className="text-base font-semibold">Facturación electrónica (SUNAT)</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="billing_auto_send"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-lg border p-3">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <FormLabel className="text-sm">Enviar a SUNAT automáticamente</FormLabel>
                      <InfoTooltip text="Activado: al pulsar «Emitir venta» también se envía a SUNAT, si el usuario tiene permiso para facturar. Desactivado: se envía después, desde las opciones de cada venta en el listado." />
                    </div>
                    <FormDescription>Al emitir una factura o boleta, se envía en el mismo momento.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLocked}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="billing_allow_pending_balance"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-lg border p-3">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <FormLabel className="text-sm">Permitir enviar ventas con saldo pendiente</FormLabel>
                      <InfoTooltip text="SUNAT recibe toda venta como pagada al contado. Si activas esta opción, una venta con saldo también se declara al contado: consúltalo con tu contador." />
                    </div>
                    <FormDescription>Ventas con adelanto o sin pago también se pueden enviar.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLocked}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="igv_exempt_type"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-1.5">
                    <FormLabel>Ventas sin IGV</FormLabel>
                    <InfoTooltip text="Cómo se declara ante SUNAT una venta sin IGV. Exonerada: una ley libera del IGV, por ejemplo en la Amazonía. Inafecta: la operación está fuera del IGV. Si tienes dudas, pregunta a tu contador." />
                  </div>
                  <Select value={field.value} onValueChange={field.onChange} disabled={isLocked}>
                    <FormControl>
                      <SelectTrigger className="w-full sm:w-72">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="exonerado">Exoneradas</SelectItem>
                      <SelectItem value="inafecto">Inafectas</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Se aplica a las ventas nuevas; las anteriores no cambian.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {message && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertError title="Error al actualizar" message={message} />
          </div>
        )}

        {canUpdate && (
        <div
          className="
            sticky bottom-4 z-20
            flex items-center justify-end
            rounded-xl border bg-background/90 p-3
            shadow-lg shadow-black/5
            backdrop-blur-md
          "
        >
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-w-40 transition-transform duration-200 active:scale-[0.98] sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Guardando...
              </>
            ) : (
              'Guardar cambios'
            )}
          </Button>
        </div>
        )}
      </form>
    </Form>
  )
}
