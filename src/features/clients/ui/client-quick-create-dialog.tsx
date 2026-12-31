'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, UserPlus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { AlertError } from '@/widgets/alerts_components'
import { TypeDocSelect, checkClientDocument, useTypeDocSelectStore } from '@/features/typedocs'
import { useClientFormStore } from '../stores/useClientFormStore'
import type { ClientApiItem } from '../model/client-api-item.dto'

const schema = z.object({
  id_typedoc: z.number().nullable(),
  business_name: z.string().min(1, 'La razón social es requerida.').max(255),
  document_number: z.string().max(20, 'Máximo 20 caracteres.').optional(),
  phone: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface ClientQuickCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Prellena la razón social — típicamente lo que el usuario ya escribió en el buscador del picker. */
  initialName?: string
  /** Prellena el número de documento — ej. el DNI/RUC que se buscó en una venta y no existe. */
  initialDocument?: string
  /** Se llama con el cliente recién creado, para seleccionarlo de inmediato. */
  onCreated: (client: ClientApiItem) => void
}

/**
 * Versión compacta de <ClientForm /> pensada para crear un cliente sin salir del flujo de armado
 * de proforma — se abre como atajo desde <ClientPickerModal /> cuando la búsqueda no encuentra al
 * cliente. Solo pide lo esencial (razón social, tipo y número de documento, teléfono); el resto
 * (dirección, contacto, correo) se completa después desde el listado de Clientes si hace falta.
 */
export function ClientQuickCreateDialog({
  open,
  onOpenChange,
  initialName,
  initialDocument,
  onCreated,
}: ClientQuickCreateDialogProps) {
  const { isSubmitting, error, fieldErrors, create, reset } = useClientFormStore()
  const typeDocs = useTypeDocSelectStore((s) => s.options)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { id_typedoc: null, business_name: '', document_number: '', phone: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        id_typedoc: null,
        business_name: initialName ?? '',
        document_number: initialDocument ?? '',
        phone: '',
      })
    }
  }, [open, initialName, initialDocument])

  useEffect(() => () => reset(), [])

  const onSubmit = async (values: FormValues) => {
    const documentError = checkClientDocument(
      typeDocs.find((t) => t.id_typedoc === values.id_typedoc),
      values.document_number
    )
    if (documentError) {
      form.setError(documentError.field, { message: documentError.message })
      return
    }

    const created = await create({
      // Sin elegir: el backend lo completa (8 dígitos = DNI, 11 = RUC).
      id_typedoc: values.id_typedoc,
      business_name: values.business_name,
      document_number: values.document_number,
      phone: values.phone,
      status: 1,
    })
    if (created) {
      onOpenChange(false)
      onCreated(created)
    } else {
      applyApiErrors(form, useClientFormStore.getState().fieldErrors)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="size-4" />
            Crear cliente
          </DialogTitle>
          <DialogDescription>
            Se selecciona apenas lo crees — puedes completar el resto de detalles después.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="business_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Razón social <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Carpintería Cillat SAC"
                      maxLength={255}
                      autoFocus
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="id_typedoc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de documento</FormLabel>
                    <FormControl>
                      <TypeDocSelect
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="Automático"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="document_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de documento</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: 20123456789" maxLength={20} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: 987654321" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Automático: 8 dígitos es DNI y 11 dígitos es RUC. Para otros documentos, elige el tipo.
            </p>

            {error && (
              <AlertError
                title="Error al crear"
                message={error}
                apiError={fieldErrors ? { errors: fieldErrors } : undefined}
              />
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} className="min-w-28">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear y seleccionar'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
