// src/features/typesections/ui/form/typesection-form.tsx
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
import { VisibilityToggle } from '@/shared/ui/visibility-toggle'
import { swalConfirm, swalError, swalSuccess } from '@/shared/lib/swal'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { formatDatetime } from '@/shared/lib/utils'
import { AlertError } from '@/widgets/alerts_components'
import { useTypeSectionListStore } from '../../stores/useTypeSectionListStore'
import { useTypeSectionFormStore } from '../../stores/useTypeSectionFormStore'

const schema = z.object({
  typesection_name:              z.string().min(1, 'El nombre es requerido.').max(255),
  typesection_description:       z.string().optional(),
  typesection_state:             z.number(),
})

type FormValues = z.infer<typeof schema>

export function TypeSectionForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                          = useTypeSectionListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset }     = useTypeSectionFormStore()
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      typesection_name: '', typesection_description: '',
      typesection_state: 1,
    },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        typesection_name:              resolved.name,
        typesection_description:       resolved.description ?? '',
        typesection_state:             resolved.stateValue,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear tipo de sección?',
      text: values.typesection_name, confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear', cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const success = isEdit
      ? await update(resolved!.id, {
          typesection_name: values.typesection_name,
          typesection_description: values.typesection_description ?? '',
          typesection_state: values.typesection_state,
          typesection_updated_at: formatDatetime(),
        })
      : await create({
          typesection_name: values.typesection_name,
          typesection_description: values.typesection_description,
          typesection_state: values.typesection_state,
          typesection_created_at: formatDatetime(),
        })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizado' : 'Creado', values.typesection_name)
      router.push('/typesections')
    } else {
      applyApiErrors(form, useTypeSectionFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="typesection_name" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="Ej: Sala" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="typesection_state" render={({ field }) => (
              <FormItem className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 sm:col-span-2">
                <FormLabel>Mostrar en el sitio web</FormLabel>
                <FormControl>
                  <VisibilityToggle checked={field.value === 1} onCheckedChange={(v) => field.onChange(v ? 1 : 0)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="typesection_description" render={({ field }) => (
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
          onCancel={() => router.push('/typesections')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        />
      </form>
    </Form>
  )
}
