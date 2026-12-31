// src/features/company/settings/ui/form/company-billing-data-card.tsx
import type { Control } from 'react-hook-form'
import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Input } from '@/shared/ui/input'
import type { CompanySettingFormValues } from '../../lib/company-setting-form.schema'
import { BillingSyncStatus } from './billing-sync-status'
import { CompanySectionTitle } from './company-section-title'

type BillingField = {
  name:
    | 'ubigeo'
    | 'department'
    | 'province'
    | 'district'
    | 'urbanization'
    | 'billing_phone'
    | 'billing_email'
    | 'website'
    | 'document_lookup_url'
  label: string
  placeholder: string
  help?: string
  /** Lo necesita facturación (se valida solo si el interruptor está activado). */
  required?: boolean
}

const FIELDS: BillingField[] = [
  {
    name: 'ubigeo',
    label: 'Ubigeo',
    placeholder: 'Ej: 160101',
    help: 'Código de 6 dígitos del distrito de la dirección fiscal. Figura en tu ficha RUC.',
    required: true,
  },
  { name: 'department', label: 'Departamento', placeholder: 'Ej: Loreto', required: true },
  { name: 'province', label: 'Provincia', placeholder: 'Ej: Maynas', required: true },
  { name: 'district', label: 'Distrito', placeholder: 'Ej: Iquitos', required: true },
  { name: 'urbanization', label: 'Urbanización', placeholder: 'Opcional' },
  { name: 'billing_phone', label: 'Teléfono', placeholder: 'Ej: 987654321' },
  { name: 'billing_email', label: 'Correo', placeholder: 'Ej: ventas@miempresa.pe' },
  { name: 'website', label: 'Sitio web', placeholder: 'Ej: www.miempresa.pe' },
  {
    name: 'document_lookup_url',
    label: 'Web de consulta',
    placeholder: 'Ej: www.miempresa.pe/cpe',
    help: 'Página donde tu cliente puede consultar su comprobante. Déjalo vacío si no tienes una.',
  },
]

interface CompanyBillingDataCardProps {
  control: Control<CompanySettingFormValues>
  disabled: boolean
  canUpdate: boolean
}

/** Datos que, junto con el logo y los datos fiscales, se imprimen en los comprobantes. */
export function CompanyBillingDataCard({
  control,
  disabled,
  canUpdate,
}: CompanyBillingDataCardProps) {
  return (
    <Card className="gap-4 py-4 overflow-hidden">
      <CardHeader className="border-b [.border-b]:pb-4">
        <CompanySectionTitle
          title="Datos para comprobantes"
          help="Se imprimen en las facturas, boletas y notas, junto con el logo, la razón social y la dirección fiscal."
        />
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <BillingSyncStatus canUpdate={canUpdate} disabled={disabled} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {FIELDS.map(({ name, label, placeholder, help, required }) => (
            <FormField
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-1.5">
                    <FormLabel>
                      {label}
                      {required && <span className="text-destructive ml-1">*</span>}
                    </FormLabel>
                    {help && <InfoTooltip text={help} />}
                  </div>
                  <FormControl>
                    <Input
                      placeholder={placeholder}
                      disabled={disabled}
                      {...(name === 'ubigeo' && { inputMode: 'numeric' as const, maxLength: 6 })}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
