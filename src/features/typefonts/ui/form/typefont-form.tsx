'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Textarea } from '@/shared/ui/textarea'
import { Card, CardContent } from '@/shared/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { FormActions } from '@/shared/ui/form-actions'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { swalConfirm, swalSuccess } from '@/shared/lib/swal'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { formatDatetime } from '@/shared/lib/utils'
import { AlertError } from '@/widgets/alerts_components'
import { useTypeFontListStore } from '../../stores/useTypeFontListStore'
import { useTypeFontFormStore } from '../../stores/useTypeFontFormStore'
import { TypeFontNameField } from '../typefont-name-field'
import { TypeFontPreview } from '../typefont-preview'

const schema = z.object({
  typefont_name:        z.string().min(1, 'El nombre es requerido.').max(255),
  typefont_description: z.string().optional(),
  typefont_state:       z.number(),
})

type FormValues = z.infer<typeof schema>

export function TypeFontForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                          = useTypeFontListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset }     = useTypeFontFormStore()
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { typefont_name: '', typefont_description: '', typefont_state: 1 },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        typefont_name:        resolved.name,
        typefont_description: resolved.description ?? '',
        typefont_state:       resolved.stateValue,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear tipo de tipografía?',
      text: values.typefont_name, confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear', cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const success = isEdit
      ? await update(resolved!.id, { typefont_name: values.typefont_name, typefont_description: values.typefont_description ?? '', typefont_state: values.typefont_state, typefont_updated_at: formatDatetime() })
      : await create({ typefont_name: values.typefont_name, typefont_description: values.typefont_description, typefont_state: values.typefont_state, typefont_created_at: formatDatetime() })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizado' : 'Creado', values.typefont_name)
      router.push('/typefonts')
    } else {
      applyApiErrors(form, useTypeFontFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="typefont_name" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <TypeFontNameField value={field.value} onChange={field.onChange} placeholder="Escribe un nombre o búscala en Google Fonts" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="sm:col-span-2">
              <TypeFontPreview family={form.watch('typefont_name')} />
            </div>
            <FormField control={form.control} name="typefont_state" render={({ field }) => (
              <FormItem className="sm:col-span-2">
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
            <FormField control={form.control} name="typefont_description" render={({ field }) => (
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
          onCancel={() => router.push('/typefonts')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        />
      </form>
    </Form>
  )
}
