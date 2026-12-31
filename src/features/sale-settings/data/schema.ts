import { z } from 'zod'

export const saleSettingSchema = z.object({
  id: z.number(),
  igvRate: z.number(),
  igvEnabledDefault: z.number(),
  igvEnabledDefaultBool: z.boolean(),
  /** Al emitir, la venta se envía sola a SUNAT. */
  billingAutoSend: z.boolean(),
  /** Cómo se declara una venta sin IGV. */
  igvExemptType: z.enum(['exonerado', 'inafecto']),
  /** Permitir enviar a SUNAT ventas con saldo pendiente. */
  billingAllowPendingBalance: z.boolean(),
  /** Preguntar solo a SUNAT el resultado de las anulaciones. */
  billingAutoCheckVoid: z.boolean(),
  status: z.number(),
  statusLabel: z.string(),
  statusValue: z.number(),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
})

export type SaleSetting = z.infer<typeof saleSettingSchema>
