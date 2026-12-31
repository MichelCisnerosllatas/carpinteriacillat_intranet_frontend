// src/features/sale-document-types/ui/form/sale-document-type-form.tsx
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { Card, CardContent } from '@/shared/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { FormActions } from '@/shared/ui/form-actions'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { swalConfirm, swalError, swalSuccess } from '@/shared/lib/swal'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { AlertError } from '@/widgets/alerts_components'
import { useSaleDocumentTypeListStore } from '../../stores/useSaleDocumentTypeListStore'
import { useSaleDocumentTypeFormStore } from '../../stores/useSaleDocumentTypeFormStore'

const schema = z.object({
  name:   z.string().min(1, 'El nombre es requerido.').max(100),
  code:   z.string().max(10).optional(),
  series: z.string().min(1, 'La serie es requerida.').max(10),
  description: z.string().optional(),
  status: z.number(),
})

type FormValues = z.infer<typeof schema>

export function SaleDocumentTypeForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                      = useSaleDocumentTypeListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset } = useSaleDocumentTypeFormStore()
  // La serie solo se pide al crear: después se cambia en la pestaña "Series y numeración".
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', code: '', series: '', description: '', status: 1 },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        name:   resolved.name,
        code:   resolved.code ?? '',
        series: resolved.series,
        description: resolved.description ?? '',
        status: resolved.stateValue,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear tipo de comprobante?',
      text: values.name, confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear', cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const success = isEdit
      ? await update(resolved!.id, { name: values.name, code: values.code, description: values.description?.trim() || null, status: values.status })
      : await create({ name: values.name, code: values.code, series: values.series, description: values.description?.trim() || null, status: values.status })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizado' : 'Creado', values.name)
      router.push('/sale-document-types')
    } else {
      applyApiErrors(form, useSaleDocumentTypeFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="Ej: Factura" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="code" render={({ field }) => (
              <FormItem>
                <FormLabel>Código</FormLabel>
                <FormControl><Input placeholder="Ej: FACTURA" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            {!isEdit && (
              <FormField control={form.control} name="series" render={({ field }) => (
                <FormItem>
                  <FormLabel>Serie <span className="text-destructive">*</span></FormLabel>
                  <FormControl><Input placeholder="Ej: F001" maxLength={10} {...field} /></FormControl>
                  <FormDescription>Después se administra en la pestaña «Series y numeración».</FormDescription>
                  <FormMessage />
                </FormItem>
              )} />
            )}
            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem className={isEdit ? 'sm:col-span-2' : undefined}>
                <FormLabel>Estado</FormLabel>
                <Select key={`status-${field.value}`} value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {ENTITY_STATES.map((s) => (
                      <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Descripción</FormLabel>
                <FormControl><Textarea placeholder="Para qué sirve este tipo..." className="resize-none" rows={3} {...field} /></FormControl>
                <FormDescription>Nota interna: no se muestra a los clientes.</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <FormActions
          isSubmitting={isSubmitting}
          isEdit={isEdit}
          onCancel={() => router.push('/sale-document-types')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        />
      </form>
    </Form>
  )
}
