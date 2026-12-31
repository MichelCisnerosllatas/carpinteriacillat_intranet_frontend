// src/features/sales/ui/pos/sale-pos-page.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { FileDown, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'
import { AlertError } from '@/widgets/alerts_components'
import { SalePaymentsSection } from '@/features/sale-payments'
import { cn } from '@/shared/lib/utils'
import { useSalePos, useSalePosShortcuts, useSaleTabs, useSaleTabsShortcuts } from '../../hooks'
import { useSalePosStore } from '../../stores/useSalePosStore'
import { useInstallmentsModalStore } from '../../stores/useInstallmentsModalStore'
import { useSaleTabsStore } from '../../stores/useSaleTabsStore'
import { SalePosTitleBar } from './tabs/sale-pos-title-bar'
import { CartTable } from './cart-table'
import { ClientField } from './client-field'
import { MobileTotalBar } from './mobile-total-bar'
import { ProductSearchField } from './product-search-field'
import { ProformaChip } from './proforma-chip'
import { ProformaImportModal } from './proforma-import-modal'
import { SaleHeaderCard } from './sale-header-card'
import { SaleObservationField } from './sale-observation-field'
import { SellerCard } from './seller-card'
import { ShortcutsHint } from './shortcuts-hint'
import { SummaryPanel } from './summary-panel'
import { useCan } from '@/features/auth/hooks/usePermission'

interface SalePosPageProps {
  mode: 'create' | 'edit'
  id?: string
  /** `/sales/create?proforma={id}` — precarga esa proforma al entrar. */
  proformaId?: number | null
  /** `/sales/create?new=1` — botón "Nueva venta": arranca en una pestaña vacía. */
  startNew?: boolean
}

/**
 * Pantalla "Realizar venta" tipo caja.
 * De arriba abajo: cabecera del comprobante (tipo, serie-N°, fecha, moneda, cliente) con el vendedor
 * a su derecha, carrito a todo el ancho y resumen (pago, montos, total y "Emitir venta").
 * Al emitir: modal de confirmación → toast (con "Ver") + pantalla limpia + tira "Última venta".
 */
export function SalePosPage({ mode, id, proformaId, startNew = false }: SalePosPageProps) {
  const showTabs = mode === 'create';
  // Al emitir una venta nueva se cierra la pestaña de ese cliente.
  const sale = useSalePos({
    mode,
    id,
    proformaId,
    onCreated: () => useSaleTabsStore.getState().closeActiveTab(),
    // Falta algo al emitir: el cursor va al primer dato que falta.
    onInvalid: (field) => {
      if (field === 'client_id') focusClient()
      else if (field === 'details') focusProductSearch()
      else if (field === 'payment')
        document
          .getElementById('pos-payment')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (field === 'installments')
        document
          .getElementById('pos-installments')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  });


  // Pestañas (un cliente por pestaña). Va DESPUÉS de useSalePos: ver comentario en useSaleTabs.
  // El aviso "Tienes N ventas sin terminar" es un modal que abre useSaleTabs al entrar.
  const tabs = useSaleTabs({
    enabled: showTabs,
    openForProforma: Boolean(proformaId),
    startNew,
  });

  const activeTabId = useSaleTabsStore((s) => s.activeTabId)
  const { proforma, currency, addProduct, addFreeLine, clearProforma } = useSalePosStore()

  const clientInputRef = useRef<HTMLInputElement>(null)
  const productInputRef = useRef<HTMLInputElement>(null)
  const [clientModalOpen, setClientModalOpen] = useState(false)
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [proformaModalOpen, setProformaModalOpen] = useState(false)
  
  // Importar una proforma requiere poder ver proformas (ver ROLES_Y_PERMISOS.md)
  const canViewProformas = useCan('proformas.view');

  // "Cliente" = primero el N° de documento (DNI/RUC). Si está desactivado ("Cliente
  // varios"), el nombre.
  const focusClient = () => {
    const documentInput = document.getElementById('pos-client-document') as HTMLInputElement | null
    if (documentInput && !documentInput.disabled) documentInput.focus()
    else clientInputRef.current?.focus()
  }
  const focusProductSearch = () => productInputRef.current?.focus()

  // Al crear, el cursor arranca en "Cliente" (primer dato que se pide en caja).
  useEffect(() => {
    if (mode === 'create' && !proformaId) focusClient()
  }, [mode, proformaId])

  // Tras emitir, la pantalla ya quedó limpia: se sube al inicio y el cursor vuelve a "Cliente".
  useEffect(() => {
    if (!sale.lastSale) return
    window.scrollTo({ top: 0, behavior: 'smooth' })
    window.setTimeout(focusClient, 50)
  }, [sale.lastSale?.id])

  // Al cambiar de pestaña: los errores en rojo eran del otro cliente, y el cursor va a "Cliente".
  // (El ref evita que corra al abrir la pantalla: solo en cambios de pestaña.)
  const previousTabRef = useRef(activeTabId)
  useEffect(() => {
    if (!showTabs || previousTabRef.current === activeTabId) return
    previousTabRef.current = activeTabId
    sale.clearErrors()
    window.setTimeout(focusClient, 50)
  }, [activeTabId])

  const installmentsModalOpen = useInstallmentsModalStore((s) => s.isOpen)
  const anyModalOpen =
    clientModalOpen || productModalOpen || proformaModalOpen || installmentsModalOpen

  useSaleTabsShortcuts({
    enabled: showTabs && !anyModalOpen && !sale.isSubmitting,
    onNewTab: tabs.openNewTab,
    onSelectTab: tabs.selectTabByIndex,
  })

  useSalePosShortcuts({
    enabled: !anyModalOpen && !sale.isSubmitting,
    onProduct: focusProductSearch,
    onClient: focusClient,
    onProforma: sale.isEdit || !canViewProformas ? undefined : () => setProformaModalOpen(true),
    onSubmit: () => void sale.submit(true),
  })

  const handleAddFreeLine = (description = '') => {
    const key = addFreeLine(description)
    // Se enfoca lo que falta llenar: la descripción o, si ya viene escrita, la cantidad.
    const field = description ? 'quantity' : 'description'
    window.setTimeout(() => {
      document
        .querySelector<HTMLElement>(`[data-line="${key}"][data-field="${field}"]`)
        ?.focus()
    }, 0)
  }

  if (sale.isLoadingSale) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-20">
        <Loader2 className="size-6 animate-spin" />
        <p className="text-sm">Cargando venta...</p>
      </div>
    )
  }

  if (sale.loadError) {
    return <AlertError title="No se pudo cargar la venta" message={sale.loadError} />
  }

  // Solo ícono: el tooltip (y el aria-label) explican qué hace y su atajo.
  const proformaButton = !sale.isEdit && canViewProformas && (
    <IconButton
      label="Importar proforma aceptada (F4)"
      className="shrink-0"
      disabled={sale.isImporting}
      onClick={() => setProformaModalOpen(true)}
      icon={sale.isImporting ? <Loader2 className="animate-spin" /> : <FileDown />}
    />
  )

  return (
    // inert: mientras se guarda no se puede tocar nada (ej. cambiar a la pestaña de otro cliente).
    <div className="flex flex-col gap-3" inert={sale.isSubmitting}>
      {/* Título + pestañas + botón "+" (solo al crear; al editar el título lo pone la página). */}
      {showTabs && (
        <SalePosTitleBar
          onNewTab={tabs.openNewTab}
          onCloseTab={(tabId) => void tabs.closeTab(tabId)}
        />
      )}

      {/* pb-24 en móvil: deja espacio para la barra inferior fija con el total. */}
      <div className="pb-24 lg:pb-0">
        <div className="flex min-w-0 flex-col gap-4">
          {/* Cabecera + vendedor. Sin permiso para elegir vendedor, la cabecera usa todo el ancho. */}
          <div
            className={cn(
              'grid grid-cols-1 gap-4',
              sale.canChooseSeller && 'lg:grid-cols-[minmax(0,1fr)_240px]'
            )}
          >
            <SaleHeaderCard
              status={sale.formDataStatus}
              statusMessage={sale.formData.message}
              onRetry={() => void sale.formData.load(true)}
              documentTypes={sale.formData.documentTypes}
              currencies={sale.formData.currencies}
              onSelectDocumentType={sale.selectDocumentType}
              documentNumber={sale.documentNumber}
              errorFor={sale.errorFor}
              clientSlot={
                <ClientField
                  inputRef={clientInputRef}
                  isInvoice={sale.isInvoice}
                  checkOtherTabs={showTabs}
                  modalOpen={clientModalOpen}
                  onModalOpenChange={setClientModalOpen}
                  onPicked={focusProductSearch}
                  error={sale.errorFor('client_id')}
                  trailing={proformaButton}
                />
              }
              proformaSlot={
                proforma && (
                  <ProformaChip
                    code={proforma.code}
                    // Al editar no se puede desvincular (el backend no acepta proforma_id en el PUT).
                    onRemove={sale.isEdit ? undefined : clearProforma}
                  />
                )
              }
            />

            {sale.canChooseSeller && <SellerCard sellerId={sale.sellerId} />}
          </div>

          <Card className="py-4">
            <CardContent className="flex flex-col gap-4 px-4 sm:px-6">
              <ProductSearchField
                inputRef={productInputRef}
                modalOpen={productModalOpen}
                onModalOpenChange={setProductModalOpen}
                onAdd={addProduct}
                onAddFreeLine={handleAddFreeLine}
              />

              <CartTable
                currency={currency}
                taxConfig={sale.taxConfig}
                errorFor={sale.errorFor}
                focusProductSearch={focusProductSearch}
              />

              {/* key: tras emitir, las observaciones vuelven a quedar plegadas. */}
              <SaleObservationField key={sale.lastSale?.id ?? 0} error={sale.errorFor('observation')} />

              {/* Los atajos solo tienen sentido con teclado físico. */}
              <div className="hidden lg:block">
                <ShortcutsHint showProforma={!sale.isEdit} showTabs={showTabs} />
              </div>
            </CardContent>
          </Card>

          {sale.serverError && (
            <AlertError title="No se pudo guardar la venta" message={sale.serverError} />
          )}

          {/* Edición: los pagos de una venta ya existente se gestionan con su sección propia. Va
            antes del resumen, que cierra la pantalla. */}
          {sale.savedSale && <SalePaymentsSection sale={sale.savedSale} />}

          <SummaryPanel
            isEdit={sale.isEdit}
            canCollect={sale.canCollect}
            pendingErrors={sale.pendingErrors}
            totals={sale.totals}
            taxConfig={sale.taxConfig}
            paidNow={sale.paidNow}
            balance={sale.balance}
            creditBalance={sale.creditBalance}
            isInvoice={sale.isInvoice}
            isCredit={sale.isCredit}
            isFullyPaid={sale.isFullyPaid}
            paymentMode={sale.paymentMode}
            onPaymentTermsChange={sale.cambiarFormaDePago}
            onEditInstallments={sale.abrirCuotas}
            onSaveInstallments={sale.guardarCuotas}
            errorFor={sale.errorFor}
            status={sale.formDataStatus}
            isSubmitting={sale.isSubmitting}
            onEmit={() => void sale.submit(true)}
            onSaveDraft={sale.isEdit ? () => void sale.submit(false) : undefined}
            lastSale={sale.lastSale}
          />
        </div>

        <MobileTotalBar
          total={sale.totals.total}
          currency={currency}
          disabled={sale.formDataStatus !== 'ready'}
          isSubmitting={sale.isSubmitting}
          onEmit={() => void sale.submit(true)}
        />

        {!sale.isEdit && (
          <ProformaImportModal
            open={proformaModalOpen}
            onOpenChange={setProformaModalOpen}
            onSelect={(pid) => void sale.importProforma(pid)}
          />
        )}
      </div>
    </div>
  )
}
