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
import { applyApiErrors } from '@/shared/lib/api-errors'
import { formatDatetime } from '@/shared/lib/utils'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { AlertError } from '@/widgets/alerts_components'
import { useCategoryListStore } from '../../stores/useCategoryListStore'
import { useCategoryFormStore } from '../../stores/useCategoryFormStore'
import { CategoryWebCheck } from './category-web-check'

const schema = z.object({
  category_name:        z.string().min(1, 'El nombre es requerido.').max(255),
  category_description: z.string().optional(),
  category_state:       z.number(),
  // Atajo: tarjeta de la categoría en el carrusel «Muebles a medida» de la web
  show_on_web:          z.boolean(),
})

type FormValues = z.infer<typeof schema>

export function CategoryForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                      = useCategoryListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset } = useCategoryFormStore()
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category_name: '', category_description: '', category_state: 1, show_on_web: false },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        category_name:        resolved.name,
        category_description: resolved.description ?? '',
        category_state:       resolved.stateValue,
        show_on_web:          resolved.web?.showOnWeb ?? false,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear categoría?',
      text: values.category_name,
      confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear',
      cancelText: 'Cancelar',
    })
    if (!confirmed) return

    // Al editar, show_on_web solo se manda si el backend ya informó la tarjeta (web) o si se tocó el check:
    // así no se oculta una tarjeta por accidente cuando el dato no vino.
    const sendShowOnWeb = resolved?.web != null || form.getFieldState('show_on_web').isDirty

    const success = isEdit
      ? await update(resolved!.id, {
          category_name:        values.category_name,
          category_description: values.category_description ?? '',
          category_state:       values.category_state,
          category_updated_at:  formatDatetime(),
          show_on_web:          sendShowOnWeb ? values.show_on_web : undefined,
        })
      : await create({
          category_name:        values.category_name,
          category_description: values.category_description,
          category_state:       String(values.category_state),
          category_created_at:  formatDatetime(),
          show_on_web:          values.show_on_web,
        })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizada' : 'Creada', values.category_name)
      router.push('/categories')
    } else {
      applyApiErrors(form, useCategoryFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="category_name" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="Ej: Mesas, Camas, Sillas..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="category_state" render={({ field }) => (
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

            <FormField control={form.control} name="category_description" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                  <Textarea placeholder="Descripción opcional de la categoría" className="resize-none" rows={3} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Atajo al final: tarjeta en el carrusel «Muebles a medida» (página Servicios) */}
            <FormField control={form.control} name="show_on_web" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <CategoryWebCheck
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  idSection={resolved?.web?.idSection}
                  disabled={isSubmitting}
                />
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <FormActions
          isSubmitting={isSubmitting}
          isEdit={isEdit}
          onCancel={() => router.push('/categories')}
          alert={error && (
            <AlertError
              title={isEdit ? 'Error al actualizar' : 'Error al crear'}
              message={error}
              apiError={fieldErrors ? { errors: fieldErrors } : undefined}
            />
          )}
        />
      </form>
    </Form>
  )
}
