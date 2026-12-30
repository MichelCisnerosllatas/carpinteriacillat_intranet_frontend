// src/features/sales/hooks/useSalePos.ts
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { proformasService } from '@/features/proformas/proformas'
import { swalConfirm } from '@/shared/lib/swal'
import { toast, toastError, toastSuccess, toastWarning } from '@/shared/lib/toast'
import { SALE_PAYMENT_METHODS } from '@/features/sale-payments'
import { useCan } from '@/features/auth/hooks/usePermission'
import { useSellerSelectStore } from '@/features/sellers'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { salesService } from '../services/sales.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'
import { useSaleFormStore } from '../stores/useSaleFormStore'
import { useSaleFormDataStore } from '../stores/useSaleFormDataStore'
import { useSalePosStore } from '../stores/useSalePosStore'
import {
  buildCreatePayload,
  buildUpdatePayload,
  calculateTotals,
  firstPosErrorField,
  summarizePosErrors,
  formatCorrelative,
  formatMoney,
  validatePosSale,
  INVOICE_CODE,
  type TaxConfig,
} from '../lib/sale-pos'
import { isTooOldForSunat, OLD_DATE_NOTICE } from '../data/billing'
import { notifyBillingResult } from '../lib/billing'
import type { Sale } from '../data/schema'

type Options = {
  mode: 'create' | 'edit'
  /** Id de la venta a editar (solo en edición). */
  id?: string
  /** `/sales/create?proforma={id}` — se importa sola al entrar. */
  proformaId?: number | null
  /** Al crear: se llama después de emitir con éxito (las pestañas cierran la de ese cliente). */
  onCreated?: () => void
  /** Si falta algo al emitir: el primer campo con error ("client_id", "details"...). */
  onInvalid?: (field: string) => void
}

// Código SUNAT de la boleta (el de la factura está en lib/sale-pos/document-rules).
const RECEIPT_CODE = '03'

/**
 * Orquesta la pantalla "Realizar venta": carga los datos de arranque, la venta a editar o la
 * proforma a importar, calcula los totales en vivo, valida y envía TODO en una sola petición.
 * El estado del borrador vive en `useSalePosStore`; este hook solo junta las piezas.
 */
export function useSalePos({ mode, id, proformaId, onCreated, onInvalid }: Options) {
  const router = useRouter()
  const isEdit = mode === 'edit'
  const pos = useSalePosStore()
  // Con `sales.view_all` se puede registrar la venta a nombre de otro vendedor (contrato §11.1).
  // Por defecto es el usuario de la sesión; sin el permiso no se manda nada y el backend usa
  // siempre al usuario autenticado.
  const canChooseSeller = useCan('sales.view_all')
  const currentUserId = useAuthStore((state) => state.session?.user.id ?? null)
  const sellerId = canChooseSeller ? (pos.sellerId ?? currentUserId) : null
  // Cobrar al emitir exige `sales.payments`. Sin el permiso la venta queda "Sin pago", aunque el
  // borrador (o una pestaña guardada) traiga otra condición.
  const canCollect = useCan('sales.payments')
  const paymentMode = canCollect ? pos.paymentMode : 'none'
  const formData = useSaleFormDataStore()
  const {
    isSubmitting,
    error,
    fieldErrors,
    createFull,
    updateFull,
    reset: resetForm,
  } = useSaleFormStore()

  const [editSale, setEditSale] = useState<Sale | null>(null)
  const [isLoadingSale, setIsLoadingSale] = useState(isEdit)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  // Los errores locales solo se muestran después del primer intento de emitir, para no llenar
  // de rojo una pantalla recién abierta.
  const [submitAttempted, setSubmitAttempted] = useState(false)
  // Qué se intentó: emitir exige más datos que solo guardar cambios (ver validatePosSale).
  const [attemptedEmit, setAttemptedEmit] = useState(true)
  // Última venta emitida en esta sesión de caja: se muestra en una tira discreta del resumen
  // (en vez de un modal) mientras la pantalla ya quedó limpia para la siguiente.
  const [lastSale, setLastSale] = useState<Sale | null>(null)
  const importedRef = useRef(false)

  // Al entrar: borrador limpio + datos de arranque frescos (el IGV pudo cambiar).
  useEffect(() => {
    pos.reset()
    resetForm()
    void formData.load(true)
    return () => {
      // Al CREAR no se limpia la venta al salir: las pestañas la guardan en ese momento
      // (useSaleTabsAutosave) y se perdería. Igual se limpia al volver a entrar (arriba).
      if (isEdit) useSalePosStore.getState().reset()
      useSaleFormStore.getState().reset()
    }
  }, [])

  // Comprobante por defecto al crear: Boleta (code "03") si existe, si no el primero.
  useEffect(() => {
    if (isEdit || pos.documentTypeId || formData.documentTypes.length === 0) return
    const receipt = formData.documentTypes.find((t) => t.code === RECEIPT_CODE)
    pos.setDocumentTypeId((receipt ?? formData.documentTypes[0]).id)
  }, [isEdit, pos.documentTypeId, formData.documentTypes])

  // Edición: se trae la venta fresca del backend (no la de la lista, puede estar desfasada).
  useEffect(() => {
    // `isLoadingSale` ya arranca en true en edición (ver useState), no hace falta setearlo aquí.
    if (!isEdit || !id) return
    salesService
      .getById(Number(id))
      .then((res) => {
        if (!res.success) throw new Error(res.message)
        const sale = mapSaleFromApi(res.data)
        // Solo una venta GUARDADA se puede editar — las demás se ven en su detalle.
        if (sale.status !== 'GUARDADA') {
          toastWarning('No se puede editar', 'Esta venta ya no está en estado Guardada.')
          router.replace(`/sales/${sale.id}`)
          return
        }
        setEditSale(sale)
        useSalePosStore.getState().loadFromSale(sale)
      })
      .catch((err: any) => {
        setLoadError(err?.response?.data?.message ?? err?.message ?? 'No se pudo cargar la venta.')
      })
      .finally(() => setIsLoadingSale(false))
  }, [isEdit, id])

  // Al editar, el IGV queda fijo desde que se creó la venta; al crear manda la configuración.
  const taxConfig: TaxConfig =
    isEdit && editSale
      ? { taxed: editSale.isTaxed, rate: editSale.igvRateApplied ?? 0 }
      : { taxed: formData.igvEnabled, rate: formData.igvRate }

  const totals = calculateTotals(pos.lines, taxConfig)
  const documentType = formData.documentTypes.find((t) => t.id === pos.documentTypeId) ?? null
  const isInvoice = documentType?.code === INVOICE_CODE
  const willSendToSunat =
    formData.billingAutoSend && (isInvoice || documentType?.code === RECEIPT_CODE)

  // Serie y N° del comprobante. Al editar ya existen; al crear, el N° es referencial (el backend lo
  // asigna al emitir) y solo se muestra si form-data envía `next_correlative`.
  const documentNumber: { series: string | null; number: string | null } =
    isEdit && editSale
      ? { series: editSale.series, number: formatCorrelative(editSale.correlative) }
      : {
          series: documentType?.series ?? null,
          number:
            documentType?.next_correlative != null
              ? formatCorrelative(documentType.next_correlative)
              : null,
        }

  // En "Completo" se paga el total; en "Adelanto" lo que se escribió; en "Sin pago" nada.
  const paidNow =
    isEdit || paymentMode === 'none'
      ? 0
      : paymentMode === 'full'
        ? totals.total
        : Math.min(pos.paymentAmount, totals.total)
  const balance = Math.max(totals.total - paidNow, 0)

  const validate = (emit: boolean) =>
    validatePosSale({
      isEdit,
      emit,
      client: pos.client,
      isGenericClient: pos.isGenericClient,
      isInvoice,
      documentTypeId: pos.documentTypeId,
      issueDate: pos.issueDate,
      lines: pos.lines,
      taxConfig,
      totals,
      paymentMode,
      paymentAmount: pos.paymentAmount,
      paymentMethod: pos.paymentMethod,
    })

  const localErrors = submitAttempted ? validate(attemptedEmit) : {}

  /** Error de un campo: primero el local (en vivo), si no el que mandó el servidor (422). Con
   * `prefix` también busca claves anidadas (ej. "payments.0.amount" para "payments"). */
  const errorFor = (key: string, prefix = false): string | undefined => {
    if (localErrors[key]) return localErrors[key]
    if (!fieldErrors) return undefined
    if (fieldErrors[key]?.[0]) return fieldErrors[key][0]
    if (!prefix) return undefined
    const nested = Object.keys(fieldErrors).find((k) => k.startsWith(`${key}.`))
    return nested ? fieldErrors[nested][0] : undefined
  }

  // Al cambiar a Factura, "Cliente varios" deja de ser válido: se limpia para que se note.
  const selectDocumentType = (typeId: number) => {
    pos.setDocumentTypeId(typeId)
    const next = formData.documentTypes.find((t) => t.id === typeId)
    if (next?.code === INVOICE_CODE && pos.isGenericClient) pos.setClient(null)
  }

  const importProforma = async (proformaToImport: number) => {
    if (useSalePosStore.getState().lines.length > 0) {
      const ok = await swalConfirm({
        title: '¿Reemplazar el carrito?',
        text: 'Los productos actuales se cambiarán por los de la proforma.',
        confirmText: 'Sí, reemplazar',
      })
      if (!ok) return
    }
    setIsImporting(true)
    try {
      const res = await proformasService.getSaleDraft(proformaToImport)
      if (!res.success) throw new Error(res.message)
      useSalePosStore.getState().loadFromDraft(res.data)
      toastSuccess('Proforma importada', `Se cargó la proforma ${res.data.proforma_code}.`)
    } catch (err: any) {
      // El backend responde 422 si la proforma no está ACEPTADA o ya tiene venta.
      toastError(
        'No se pudo importar la proforma',
        err?.response?.data?.message ?? err?.message ?? 'Intenta de nuevo.'
      )
    } finally {
      setIsImporting(false)
    }
  }

  // `/sales/create?proforma={id}` — se importa una sola vez al entrar.
  useEffect(() => {
    if (isEdit || !proformaId || importedRef.current) return
    importedRef.current = true
    void importProforma(proformaId)
  }, [isEdit, proformaId])

  /** Texto del modal de confirmación: "Cliente · Comprobante · Total · Pago · Saldo". */
  const buildConfirmSummary = (emit: boolean): string => {
    const clientName = pos.client?.name ?? (pos.isGenericClient ? 'Cliente varios' : 'Sin cliente')
    const parts = [
      `Cliente: ${clientName}`,
      `Comprobante: ${documentType?.name ?? '—'}`,
      `Total: ${formatMoney(totals.total, pos.currency)}`,
    ]
    // Si se puede elegir vendedor, se confirma a nombre de quién queda la venta.
    if (canChooseSeller && sellerId) {
      const seller = useSellerSelectStore.getState().options.find((o) => o.id === sellerId)
      if (seller) parts.splice(1, 0, `Vendedor: ${seller.name}`)
    }
    // En edición el pago no se toca desde aquí (va por la sección de pagos).
    if (!isEdit) {
      const methodLabel =
        SALE_PAYMENT_METHODS.find((m) => m.value === pos.paymentMethod)?.label ?? ''
      parts.push(
        paidNow > 0
          ? `Paga: ${formatMoney(paidNow, pos.currency)}${methodLabel ? ` (${methodLabel})` : ''}`
          : 'Sin pago ahora'
      )
      parts.push(`Saldo: ${formatMoney(balance, pos.currency)}`)
    }
    // Envío automático: se avisa antes, porque después de enviado ya no se puede editar.
    if (emit && willSendToSunat) {
      parts.push('Se enviará a SUNAT')
      if (isTooOldForSunat(pos.issueDate)) parts.push(OLD_DATE_NOTICE)
    }
    return parts.join(' · ')
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // GENERAR LA VENTA — empieza a leer por `submit`; cada paso está justo debajo.
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Se ejecuta al pulsar "Emitir venta" (emit = true) o "Guardar cambios" de una venta que se
   * está editando (emit = false).
   */
  const submit = async (emit = true) => {
    if (isSubmitting) return // ya se está enviando: evita el doble clic

    // PASO 1: revisar que no falte nada
    if (!revisarDatos(emit)) return

    // PASO 2: preguntar "¿Emitir la venta?"
    if (!(await confirmarVenta(emit))) return

    // PASO 3: juntar en una sola variable todo lo que hay en pantalla
    const datos = juntarDatos()

    // PASO 4: enviar la venta al backend
    const venta = await enviarVenta(datos, emit)
    if (!venta) return

    // PASO 5: avisar que salió bien y dejar lista la pantalla
    if (isEdit) terminarEdicion(venta, emit)
    else terminarVentaNueva(venta)
  }

  /** PASO 1. true = todo bien. Si falta algo: aviso, campos en rojo y cursor en el primero. */
  const revisarDatos = (emit: boolean): boolean => {
    // Desde aquí los campos con error se pintan en rojo (ver `localErrors`).
    setSubmitAttempted(true)
    setAttemptedEmit(emit)

    // `errors` es un objeto { campo: mensaje }. Vacío = no hay errores.
    const errors = validate(emit)
    if (Object.keys(errors).length === 0) return true

    toastError(
      emit ? 'No se puede emitir todavía' : 'No se puede guardar todavía',
      summarizePosErrors(errors)
    )
    const firstField = firstPosErrorField(errors)
    if (firstField) onInvalid?.(firstField)
    return false
  }

  /** PASO 2. Muestra un resumen (cliente, comprobante, montos). true = el usuario aceptó. */
  const confirmarVenta = (emit: boolean): Promise<boolean> =>
    swalConfirm({
      title: emit ? '¿Emitir la venta?' : '¿Guardar los cambios?',
      text: buildConfirmSummary(emit),
      confirmText: emit ? 'Sí, emitir' : 'Sí, guardar',
      cancelText: 'Revisar',
    })

  /** PASO 3. `pos` es la memoria de la pantalla (useSalePosStore): de ahí sale casi todo. */
  const juntarDatos = () => ({
    client: pos.client,
    documentTypeId: pos.documentTypeId as number,
    issueDate: pos.issueDate,
    currency: pos.currency,
    observation: pos.observation,
    proformaId: pos.proforma?.id ?? null,
    lines: pos.lines, // los productos del carrito
    paymentMode, // completo, adelanto o sin pago
    paymentAmount: pos.paymentAmount,
    paymentMethod: pos.paymentMethod,
    sellerId,
    total: totals.total,
  })

  /**
   * PASO 4. `buildCreatePayload` / `buildUpdatePayload` cambian los nombres a los que espera el
   * backend (client → client_id). Devuelve la venta guardada, o null si falló.
   */
  const enviarVenta = async (
    datos: ReturnType<typeof juntarDatos>,
    emit: boolean
  ): Promise<Sale | null> => {
    const venta =
      isEdit && editSale
        ? await updateFull(editSale.id, buildUpdatePayload(datos, emit)) // PUT /sales/{id}/full
        : await createFull(buildCreatePayload(datos)) // POST /sales/full

    if (!venta) {
      toastError('No se pudo guardar', useSaleFormStore.getState().error ?? 'Revisa los datos.')
    }
    return venta
  }

  /** PASO 5 (al editar). Avisa y vuelve al detalle de esa venta. */
  const terminarEdicion = (venta: Sale, emit: boolean) => {
    toastSuccess(emit ? 'Venta emitida' : 'Cambios guardados', venta.code)
    if (emit) notifyBillingResult(venta)
    router.push(`/sales/${venta.id}`)
  }

  /** PASO 5 (al crear). Avisa y limpia la pantalla para la siguiente venta. */
  const terminarVentaNueva = (venta: Sale) => {
    // Se usa `toast` directo porque toastSuccess no admite el botón "Ver".
    toast.success('Venta emitida', {
      description:
        `${venta.code} · ${formatMoney(venta.total, venta.currency)}` +
        (venta.balance > 0 ? ` · Saldo ${formatMoney(venta.balance, venta.currency)}` : ''),
      action: { label: 'Ver', onClick: () => router.push(`/sales/${venta.id}`) },
    })
    // Si se envió a SUNAT en el mismo clic, se avisa si fue aceptada o rechazada.
    notifyBillingResult(venta)
    setLastSale(venta)

    // Limpiar errores, carrito y cliente.
    setSubmitAttempted(false)
    resetForm()
    pos.reset()
    onCreated?.() // cierra la pestaña de este cliente

    // El correlativo avanzó: se refresca para mostrar el siguiente N°.
    void useSaleFormDataStore.getState().load(true)
    // Si se llegó con ?proforma=..., se limpia la URL para no volver a importarla.
    if (proformaId) router.replace('/sales/create')
  }

  /** Borra los errores en rojo (al cambiar de pestaña: son de la venta del otro cliente). */
  const clearErrors = () => {
    setSubmitAttempted(false)
    resetForm()
  }

  return {
    isEdit,
    editSale,
    clearErrors,
    isLoadingSale,
    loadError,
    formData,
    taxConfig,
    totals,
    documentType,
    documentNumber,
    isInvoice,
    paidNow,
    balance,
    errorFor,
    selectDocumentType,
    importProforma,
    isImporting,
    submit,
    isSubmitting,
    serverError: error,
    lastSale,
    canChooseSeller,
    canCollect,
    /** Lista de errores visibles, para el aviso rojo junto al botón "Emitir venta". */
    pendingErrors: [...new Set(Object.values(localErrors))],
    sellerId,
  }
}
