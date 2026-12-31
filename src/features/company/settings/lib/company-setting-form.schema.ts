// src/features/company/settings/lib/company-setting-form.schema.ts
import { z } from 'zod'

/** Texto opcional con un máximo de caracteres. */
const optionalText = (max: number) =>
  z.string().trim().max(max, `No debe superar los ${max} caracteres.`)

const NO_SPACES = /^\S*$/

const companySettingFields = z.object({
  business_name: z
    .string()
    .trim()
    .min(1, 'La razón social es requerida.')
    .max(250, 'La razón social no debe superar los 250 caracteres.'),

  trade_name: z
    .string()
    .trim()
    .max(250, 'El nombre comercial no debe superar los 250 caracteres.')
    .optional(),

  tax_id: z
    .string()
    .trim()
    .max(20, 'El RUC no debe superar los 20 caracteres.')
    .optional(),

  tax_address: optionalText(300),

  logo: z
    .string()
    .max(255)
    .optional(),

  status: z.number(),

  // Datos que salen en los comprobantes
  ubigeo: z.string().trim().regex(/^(\d{6})?$/, 'El ubigeo debe tener 6 dígitos.'),
  department: optionalText(100),
  province: optionalText(100),
  district: optionalText(100),
  urbanization: optionalText(150),
  billing_phone: optionalText(30),
  billing_email: z.union([z.literal(''), z.string().trim().email('El correo no es válido.').max(150)]),
  website: optionalText(150).regex(NO_SPACES, 'No debe tener espacios.'),
  document_lookup_url: optionalText(200).regex(NO_SPACES, 'No debe tener espacios.'),

  /** Interruptor "Actualizar también en facturación". */
  sync_billing: z.boolean(),
})

/** Lo que fact_cillat necesita para que el comprobante salga completo. */
const REQUIRED_FOR_BILLING = {
  tax_id: 'el RUC',
  tax_address: 'la dirección fiscal',
  ubigeo: 'el ubigeo',
  department: 'el departamento',
  province: 'la provincia',
  district: 'el distrito',
} as const

export const companySettingFormSchema = companySettingFields.superRefine((values, ctx) => {
  if (!values.sync_billing) return

  for (const [field, label] of Object.entries(REQUIRED_FOR_BILLING)) {
    if (!values[field as keyof typeof REQUIRED_FOR_BILLING]) {
      ctx.addIssue({
        code: 'custom',
        path: [field],
        message: `Para actualizar facturación, completa ${label}.`,
      })
    }
  }
})

export type CompanySettingFormValues = z.infer<
  typeof companySettingFormSchema
>

export const COMPANY_SETTING_DEFAULT_VALUES: CompanySettingFormValues = {
  business_name: '',
  trade_name: '',
  tax_id: '',
  tax_address: '',
  logo: undefined,
  status: 1,
  ubigeo: '',
  department: '',
  province: '',
  district: '',
  urbanization: '',
  billing_phone: '',
  billing_email: '',
  website: '',
  document_lookup_url: '',
  // Activado siempre al entrar: lo normal es que los comprobantes salgan con los datos actuales.
  sync_billing: true,
}
