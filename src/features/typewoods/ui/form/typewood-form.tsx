// src/features/typewoods/ui/form/typewood-form.tsx
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { Card, CardContent } from '@/shared/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { FormActions } from '@/shared/ui/form-actions'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { swalConfirm, swalError, swalSuccess } from '@/shared/lib/swal'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { formatDatetime } from '@/shared/lib/utils'
import { AlertError } from '@/widgets/alerts_components'
import { useTypeWoodListStore } from '../../stores/useTypeWoodListStore'
import { useTypeWoodFormStore } from '../../stores/useTypeWoodFormStore'

const schema = z.object({
  typewood_name:        z.string().min(1, 'El nombre es requerido.').max(255),
  typewood_description: z.string().optional(),
  typewood_state:       z.number(),
})

type FormValues = z.infer<typeof schema>

export function TypeWoodForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                          = useTypeWoodListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset }     = useTypeWoodFormStore()
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { typewood_name: '', typewood_description: '', typewood_state: 1 },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        typewood_name:        resolved.name,
        typewood_description: resolved.description ?? '',
        typewood_state:       resolved.stateValue,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear tipo de madera?',
      text: values.typewood_name, confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear', cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const success = isEdit
      ? await update(resolved!.id, { typewood_name: values.typewood_name, typewood_description: values.typewood_description ?? '', typewood_state: values.typewood_state, typewood_updated_at: formatDatetime() })
      : await create({ typewood_name: values.typewood_name, typewood_description: values.typewood_description, typewood_state: values.typewood_state, typewood_created_at: formatDatetime() })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizado' : 'Creado', values.typewood_name)
      router.push('/typewoods')
    } else {
      applyApiErrors(form, useTypeWoodFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="typewood_name" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="Ej: Pino" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="typewood_state" render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select key={`state-${field.value}`} value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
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
            <FormField control={form.control} name="typewood_description" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Descripción</FormLabel>
                <FormControl><Textarea placeholder="Descripción opcional" className="resize-none" rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <FormActions
          isSubmitting={isSubmitting}
          isEdit={isEdit}
          onCancel={() => router.push('/typewoods')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        />
      </form>
    </Form>
  )
}
