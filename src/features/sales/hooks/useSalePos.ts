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
import { mapSaleFromApi, useSaleListStore } from '../stores/useSaleListStore'
import { useSaleFormStore } from '../stores/useSaleFormStore'
import { useSaleFormDataStore } from '../stores/useSaleFormDataStore'
import { useSalePosStore } from '../stores/useSalePosStore'
import { useInstallmentsModalStore, type CreditTerms } from '../stores/useInstallmentsModalStore'
import {
  buildCreatePayload,
  buildUpdatePayload,
  calculateTotals,
  firstPosErrorField,
  summarizePosErrors,
  formatCorrelative,
  formatMoney,
  getAffectation,
  round2,
  validatePosSale,
  INVOICE_CODE,
  type PaymentMode,
  type TaxConfig,
} from '../lib/sale-pos'
import { isEqualSplit, splitEqually } from '../lib/installments'
import { isTooOldForSunat, OLD_DATE_NOTICE } from '../data/billing'
import { notifyBillingResult } from '../lib/billing'
import type { Sale } from '../data/schema'

export type FormDataStatus = 'loading' | 'error' | 'ready'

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
  const formData = useSaleFormDataStore()
  // Comprobantes, serie e IGV: 'loading' = cargando, 'error' = falló, 'ready' = listos. Sin ellos no
  // se puede emitir, aunque hayan quedado datos de una visita anterior (podrían estar viejos).
  const formDataStatus: FormDataStatus = formData.isError
    ? 'error'
    : formData.isLoading || !formData.hasLoaded
      ? 'loading'
      : 'ready'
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

  // Cada sucursal tiene sus series: al cambiar de sucursal se piden otra vez el N° y el IGV.
  const activeBranchId = useAuthStore((state) => state.activeBranchId)
  const loadedBranchRef = useRef(activeBranchId)
  useEffect(() => {
    if (isEdit || loadedBranchRef.current === activeBranchId) return
    loadedBranchRef.current = activeBranchId
    void useSaleFormDataStore.getState().load(true)
  }, [isEdit, activeBranchId])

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
        // La sección "Cobros" actualiza esta copia cuando se agrega o elimina un pago.
        useSaleListStore.getState().setCurrentItem(sale)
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
      ? {
          taxed: editSale.isTaxed,
          rate: editSale.igvRateApplied ?? 0,
          affectation: editSale.igvAffectation,
        }
      : {
          taxed: formData.igvEnabled,
          rate: formData.igvRate,
          affectation: getAffectation(
            formData.igvEnabled ? '10' : formData.igvExemptCode,
            formData.igvEnabled
          ),
        }

  const totals = calculateTotals(pos.lines, taxConfig)
  const documentType = formData.documentTypes.find((t) => t.id === pos.documentTypeId) ?? null
  const isInvoice = documentType?.code === INVOICE_CODE
  // Tener cuotas es lo que hace que la factura sea al crédito (ver guardarCuotas).
  const wantsCredit = isInvoice && pos.installments.length > 0
  // Cuánto paga ahora. En una boleta se elige en "Cobro"; en una factura sale de la forma de pago.
  const getPaymentMode = (): PaymentMode => {
    if (!canCollect) return 'none'
    if (!isInvoice) return pos.paymentMode
    if (!wantsCredit) return 'full' // contado: paga todo
    return pos.paymentAmount > 0 ? 'partial' : 'none' // crédito: con o sin adelanto
  }
  const paymentMode = getPaymentMode()
  const willSendToSunat =
    formData.billingAutoSend && (isInvoice || documentType?.code === RECEIPT_CODE)

  // Serie y N° del comprobante. Al editar ya existen; al crear, el N° es referencial (el backend lo
  // asigna al emitir) y solo se muestra si form-data envía `next_correlative`.
  const documentNumber: { series: string | null; number: string | null } =
    isEdit && editSale
      ? { series: editSale.series, number: formatCorrelative(editSale.correlative) }
      : {
          series: formDataStatus === 'ready' ? (documentType?.series ?? null) : null,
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

  // Lo que se reparte en cuotas. Al editar, el saldo descuenta los pagos que ya
  // tiene, incluidos los que se agreguen en esta misma pantalla (sección "Cobros").
  const currentSale = useSaleListStore((state) => state.currentItem)
  const savedSale = currentSale?.id === editSale?.id ? currentSale : editSale
  const alreadyPaid = isEdit ? (savedSale?.amountPaid ?? 0) : 0
  const creditBalance = isEdit ? Math.max(round2(totals.total - alreadyPaid), 0) : round2(balance)
  const isFullyPaid = isEdit && alreadyPaid > 0 && creditBalance <= 0
  const isCredit = wantsCredit && !isFullyPaid
  const installments = isCredit ? pos.installments : []

  // Si cambia el saldo (otro producto, otro adelanto), las cuotas iguales se vuelven a repartir.
  // Si se cambió un monto a mano no se toca: la pantalla avisa que no suman.
  const previousBalanceRef = useRef(creditBalance)
  useEffect(() => {
    const previous = previousBalanceRef.current
    previousBalanceRef.current = creditBalance
    const current = useSalePosStore.getState().installments
    if (previous === creditBalance || current.length === 0) return
    if (isEqualSplit(current, previous)) pos.setInstallments(splitEqually(current, creditBalance))
  }, [creditBalance])

  /** Forma de pago de la factura. Crédito abre el modal: recién al guardarlo cambia la venta. */
  const cambiarFormaDePago = (credit: boolean) => {
    if (credit) abrirCuotas()
    else pos.setInstallments([])
  }

  /** Abre el modal con lo que ya está pactado (o en blanco la primera vez). */
  const abrirCuotas = () => {
    const total = isEdit ? creditBalance : totals.total
    if (total <= 0) {
      toastWarning('Agrega productos primero', 'Las cuotas se calculan con el total de la venta.')
      return
    }
    // Si venía de una boleta con adelanto, se propone ese monto.
    const hasAdvance = canCollect && (isCredit || pos.paymentMode === 'partial')
    useInstallmentsModalStore.getState().abrir({
      total,
      issueDate: pos.issueDate,
      currency: pos.currency,
      canAdvance: !isEdit && canCollect,
      advance: !isEdit && hasAdvance ? pos.paymentAmount : 0,
      paymentMethod: pos.paymentMethod,
      installments,
    })
  }

  /** "Guardar cuotas" del modal: aquí la venta pasa a ser al crédito. */
  const guardarCuotas = (terms: CreditTerms) => {
    pos.setPaymentAmount(terms.advance)
    if (terms.paymentMethod) pos.setPaymentMethod(terms.paymentMethod)
    pos.setInstallments(terms.installments)
  }

  const validate = (emit: boolean) =>
    validatePosSale({
      isEdit,
      emit,
      client: pos.client,
      isGenericClient: pos.isGenericClient,
      isInvoice,
      documentTypeId: pos.documentTypeId,
      issueDate: pos.issueDate,
      observation: pos.showObservation ? pos.observation : '',
      lines: pos.lines,
      taxConfig,
      totals,
      paymentMode,
      paymentAmount: pos.paymentAmount,
      paymentMethod: pos.paymentMethod,
      currency: pos.currency,
      installments,
      balance: creditBalance,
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
    parts.push(isCredit ? `Al crédito en ${installments.length} cuota(s)` : 'Al contado')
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
    if (formDataStatus !== 'ready') return // faltan el comprobante y el IGV (el botón está bloqueado)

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
    showObservation: pos.showObservation,
    proformaId: pos.proforma?.id ?? null,
    lines: pos.lines, // los productos del carrito
    paymentMode, // completo, adelanto o sin pago
    paymentAmount: pos.paymentAmount,
    paymentMethod: pos.paymentMethod,
    installments, // solo si es una factura al crédito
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
    /** La venta que se edita, con sus pagos al día. */
    savedSale: isEdit ? savedSale : null,
    clearErrors,
    isLoadingSale,
    loadError,
    formData,
    formDataStatus,
    taxConfig,
    totals,
    documentType,
    documentNumber,
    isInvoice,
    paidNow,
    balance,
    creditBalance,
    isCredit,
    isFullyPaid,
    paymentMode,
    cambiarFormaDePago,
    abrirCuotas,
    guardarCuotas,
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
