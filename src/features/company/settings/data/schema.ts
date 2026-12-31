import { z } from 'zod'

export const companySettingSchema = z.object({
  id: z.number(),
  businessName: z.string(),
  tradeName: z.string().nullable(),
  taxId: z.string().nullable(),
  taxAddress: z.string().nullable(),
  logo: z.string().nullable(),
  status: z.number(),
  statusLabel: z.string(),
  statusValue: z.number(),
  // Datos que salen en los comprobantes
  ubigeo: z.string().nullable(),
  department: z.string().nullable(),
  province: z.string().nullable(),
  district: z.string().nullable(),
  urbanization: z.string().nullable(),
  billingPhone: z.string().nullable(),
  billingEmail: z.string().nullable(),
  website: z.string().nullable(),
  documentLookupUrl: z.string().nullable(),
  // Estado de esos datos en fact_cillat (null = nunca se enviaron)
  billingSync: z.object({
    status: z.enum(['sincronizado', 'pendiente', 'error']).nullable(),
    message: z.string().nullable(),
    syncedAt: z.string().nullable(),
  }),
  createdAt: z.string(),
  updatedAt: z.string().nullable(),
})

export type CompanySetting = z.infer<typeof companySettingSchema>
