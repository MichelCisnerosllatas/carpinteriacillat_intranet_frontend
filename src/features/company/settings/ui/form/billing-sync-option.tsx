// src/features/company/settings/ui/form/billing-sync-option.tsx
import type { Control } from 'react-hook-form'
import { Card, CardContent } from '@/shared/ui/card'
import { FormControl, FormDescription, FormField, FormItem, FormLabel } from '@/shared/ui/form'
import { Switch } from '@/shared/ui/switch'
import type { CompanySettingFormValues } from '../../lib/company-setting-form.schema'

interface BillingSyncOptionProps {
  control: Control<CompanySettingFormValues>
  disabled: boolean
}

/** Opción al final del formulario: guardar los datos también en facturación (cillatfact). */
export function BillingSyncOption({ control, disabled }: BillingSyncOptionProps) {
  return (
    <Card className="gap-4 py-4">
      <CardContent>
        <FormField
          control={control}
          name="sync_billing"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <FormLabel>Actualizar también en facturación</FormLabel>
                <FormDescription>
                  {field.value
                    ? 'Los comprobantes que emitas desde ahora saldrán con estos datos. Los ya emitidos no cambian.'
                    : 'Se guardará solo en este sistema: los comprobantes saldrán con los datos anteriores.'}
                </FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} disabled={disabled} />
              </FormControl>
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
