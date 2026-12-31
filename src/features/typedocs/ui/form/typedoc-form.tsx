// src/features/typedocs/ui/form/typedoc-form.tsx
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
import { formatDatetime } from '@/shared/lib/utils'
import { AlertError } from '@/widgets/alerts_components'
import { useTypeDocListStore } from '../../stores/useTypeDocListStore'
import { useTypeDocFormStore } from '../../stores/useTypeDocFormStore'
import { SUNAT_DOCUMENT_CODES } from '../../lib/sunat-document'

/** El Select no admite un valor vacío: esto representa "sin código". */
const NO_CODE = 'none'

const schema = z.object({
  typedoc_sunat_code:  z.string().nullable(),
  typedoc_name:        z.string().min(1, 'El nombre es requerido.').max(255),
  typedoc_description: z.string().optional(),
  typedoc_state:       z.number(),
})

type FormValues = z.infer<typeof schema>

export function TypeDocForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const { currentItem, items }                                          = useTypeDocListStore()
  const { isSubmitting, error, fieldErrors, create, update, reset }     = useTypeDocFormStore()
  const isEdit = mode === 'edit'
  const resolved = currentItem ?? (id ? items.find((i) => i.id === Number(id)) ?? null : null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { typedoc_sunat_code: null, typedoc_name: '', typedoc_description: '', typedoc_state: 1 },
  })

  useEffect(() => {
    if (isEdit && resolved) {
      form.reset({
        typedoc_sunat_code:  resolved.sunatCode,
        typedoc_name:        resolved.name,
        typedoc_description: resolved.description ?? '',
        typedoc_state:       resolved.stateValue,
      })
    }
  }, [isEdit, resolved?.id])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const confirmed = await swalConfirm({
      title: isEdit ? '¿Guardar cambios?' : '¿Crear tipo de documento?',
      text: values.typedoc_name, confirmText: isEdit ? 'Sí, guardar' : 'Sí, crear', cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const success = isEdit
      ? await update(resolved!.id, { typedoc_sunat_code: values.typedoc_sunat_code, typedoc_name: values.typedoc_name, typedoc_description: values.typedoc_description ?? '', typedoc_state: values.typedoc_state, typedoc_updated_at: formatDatetime() })
      : await create({ typedoc_sunat_code: values.typedoc_sunat_code, typedoc_name: values.typedoc_name, typedoc_description: values.typedoc_description, typedoc_state: values.typedoc_state, typedoc_created_at: formatDatetime() })

    if (success) {
      await swalSuccess(isEdit ? 'Actualizado' : 'Creado', values.typedoc_name)
      router.push('/typedocs')
    } else {
      applyApiErrors(form, useTypeDocFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 max-w-2xl">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="typedoc_name" render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input placeholder="Ej: Contrato" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="typedoc_sunat_code" render={({ field }) => (
              <FormItem>
                <FormLabel>Código SUNAT</FormLabel>
                <Select key={`sunat-${field.value}`} value={field.value ?? NO_CODE} onValueChange={(v) => field.onChange(v === NO_CODE ? null : v)}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value={NO_CODE}>Sin código (uso interno)</SelectItem>
                    {SUNAT_DOCUMENT_CODES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.value} - {c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Es el que se envía a SUNAT al facturar. Sin código no se puede facturar a clientes con este documento.</FormDescription>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="typedoc_state" render={({ field }) => (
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
            <FormField control={form.control} name="typedoc_description" render={({ field }) => (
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
          onCancel={() => router.push('/typedocs')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        />
      </form>
    </Form>
  )
}
