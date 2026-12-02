// Valores que el backend acepta en los filtros de opción fija (contrato Reportes V3 §3).
// Enviar otro valor de `status` responde 422, por eso las listas son por reporte.

export type ReportOption = { value: string; label: string }

export const SALE_STATUS_OPTIONS: ReportOption[] = [
  { value: 'GUARDADA', label: 'Guardada' },
  { value: 'EMITIDA', label: 'Emitida' },
  { value: 'ANULADA', label: 'Anulada' },
]

// Estado EFECTIVO: "Pendiente" = vigente (sin vencimiento o vence hoy o después);
// "Vencida" = pendiente con vencimiento pasado (el backend no toca la BD).
export const PROFORMA_STATUS_OPTIONS: ReportOption[] = [
  { value: 'PENDIENTE', label: 'Pendiente (vigente)' },
  { value: 'VENCIDA', label: 'Vencida' },
  { value: 'ACEPTADA', label: 'Aceptada' },
  { value: 'CONVERTIDA', label: 'Convertida' },
  { value: 'RECHAZADA', label: 'Rechazada' },
  { value: 'ANULADA', label: 'Anulada' },
]

// "Nuevo" incluye el estado antiguo "pending".
export const CONTACT_STATUS_OPTIONS: ReportOption[] = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'atendido', label: 'Atendido' },
  { value: 'descartado', label: 'Descartado' },
]

// "Otro" incluye los pagos registrados sin método.
export const PAYMENT_METHOD_OPTIONS: ReportOption[] = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'YAPE', label: 'Yape' },
  { value: 'PLIN', label: 'Plin' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
  { value: 'TARJETA', label: 'Tarjeta' },
  { value: 'OTRO', label: 'Otro / sin método' },
]

// Estado de pago ACTUAL de la venta (filtro V4 del registro de ventas, = dona del dashboard).
export const PAYMENT_STATUS_OPTIONS: ReportOption[] = [
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'PARCIAL', label: 'Parcial' },
  { value: 'PAGADO', label: 'Pagado' },
]

// Etapas del embudo y de Oportunidades (filtro V4 del reporte de proformas). Se combina con `status`.
export const PROFORMA_STAGE_OPTIONS: ReportOption[] = [
  { value: 'accepted_or_converted', label: 'Aceptadas o convertidas' },
  { value: 'converted_with_sale', label: 'Convertidas en venta' },
  { value: 'accepted_without_sale', label: 'Aceptadas sin venta' },
]

export const PROJECT_TYPE_OPTIONS: ReportOption[] = [
  { value: 'cocina', label: 'Cocina' },
  { value: 'closet_dormitorio', label: 'Closet / dormitorio' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'puertas_ventanas', label: 'Puertas y ventanas' },
  { value: 'restauracion', label: 'Restauración' },
  { value: 'otro', label: 'Otro' },
  { value: 'sin_tipo', label: 'Sin especificar' },
]

/** ¿El valor está en la lista? Compara sin distinguir mayúsculas (el backend normaliza). */
export function findOption(options: ReportOption[], value: string | null | undefined): ReportOption | undefined {
  if (!value) return undefined
  return options.find((option) => option.value.toLowerCase() === value.toLowerCase())
}
