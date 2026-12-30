'use client'

import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { Eye, Pencil, Repeat, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import NProgress from 'nprogress'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { swalConfirm, swalConfirmAction, swalDeleteConfirm, swalError } from '@/shared/lib/swal'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { useSaleListStore } from '../../stores/useSaleListStore'
import { useSaleDeleteStore } from '../../stores/useSaleDeleteStore'
import { getSaleStatusOption, getValidStatusTransitions, formatSaleCurrency } from '../../data/data'
import { canCancelWithoutSunat } from '../../data/billing'
import { useSaleBillingActions } from '../../hooks/useSaleBillingActions'
import { notifyBillingResult } from '../../lib/billing'
import { INVOICE_CODE, validateInvoiceClient } from '../../lib/sale-pos'
import type { Sale, SaleStatus } from '../../data/schema'
import { useCan } from '@/features/auth/hooks/usePermission'
import { BillingMenuItems } from '../billing/billing-menu-items'

export function SalesRowActions({ row }: { row: Row<Sale> }) {
  const router = useRouter()
  const { setCurrentItem } = useSaleListStore()
  const { deleteItem, changeStatus } = useSaleDeleteStore()
  // payment_status NUNCA se cambia desde acá — solo `status` (ciclo de vida del documento) tiene
  // transiciones editables, ver «Conceptos clave» punto 5-6 en sales.md.
  // Si SUNAT tiene el comprobante no se ofrece "Anulada": se usa "Anular en SUNAT".
  const transitions = getValidStatusTransitions(row.original.status).filter(
    (t) => t.value !== 'ANULADA' || canCancelWithoutSunat(row.original)
  )
  const billing = useSaleBillingActions(
    row.original,
    () => void useSaleListStore.getState().load()
  )

  // Permisos del usuario (ver ROLES_Y_PERMISOS.md)
  const canView = useCan('sales.view')
  const canUpdate = useCan('sales.update')
  const canChangeState = useCan('sales.state')
  const canDelete = useCan('sales.delete')
  const showEdit = row.original.status === 'GUARDADA' && canUpdate
  const showChangeState = transitions.length > 0 && canChangeState

  const handleView = () => {
    setCurrentItem(row.original)
    NProgress.start()
    router.push(`/sales/${row.original.id}`)
  }

  const handleEdit = () => {
    setCurrentItem(row.original)
    NProgress.start()
    router.push(`/sales/edit/${row.original.id}`)
  }

  const handleChangeStatus = async (newStatus: SaleStatus) => {
    const opt = getSaleStatusOption(newStatus)
    const sale = row.original

    // Una factura no se emite sin cliente con RUC (misma regla que "Realizar venta").
    if (newStatus === 'EMITIDA' && sale.saleDocumentTypeCode === INVOICE_CODE) {
      const error = validateInvoiceClient(
        sale.clientId ? { document: sale.clientDocument } : null
      )
      if (error) {
        const title = `No se puede emitir ${sale.code}`
        if (!showEdit) {
          swalError(title, error)
          return
        }
        const goToEdit = await swalConfirm({
          title,
          text: error,
          icon: 'error',
          confirmText: 'Editar venta',
          cancelText: 'Cerrar',
        })
        if (goToEdit) handleEdit()
        return
      }
    }

    // `status` (documento) y `payment_status` (cobro) son independientes a propósito — se puede
    // emitir con saldo pendiente, el cobro normalmente sigue durante la fabricación (ver
    // «Conceptos clave» punto 5 en sales.md). Esto NO bloquea nada — solo avisa, para que no se
    // emita una venta sin pagos por descuido, quedando "perdida de vista" del cobro.
    const willEmitUnpaid = newStatus === 'EMITIDA' && sale.paymentStatus !== 'PAGADO'

    await swalConfirmAction({
      title: `¿Cambiar estado a "${opt.label}"?`,
      text: willEmitUnpaid
        ? `${sale.code} — todavía tiene un saldo pendiente de ${formatSaleCurrency(sale.balance, sale.currency)}. Puedes emitirla igual y seguir cobrando después.`
        : sale.code,
      icon: willEmitUnpaid ? 'warning' : undefined,
      confirmText: 'Sí, continuar',
      cancelText: 'Cancelar',
      loading: { title: 'Actualizando estado...' },
      action: async ({ close, showError }) => {
        const ok = await changeStatus(row.original.id, newStatus)
        if (ok) {
          toastSuccess('Estado actualizado', `"${row.original.code}" ahora está ${opt.label.toLowerCase()}.`)
          close()
          // Con el envío automático, al emitir también se envió a SUNAT: se avisa el resultado.
          const updated = useSaleListStore.getState().items.find((i) => i.id === sale.id)
          if (newStatus === 'EMITIDA' && updated) notifyBillingResult(updated)
        } else {
          showError(useSaleDeleteStore.getState().error ?? 'No se pudo cambiar el estado.')
        }
      },
    })
  }

  const handleDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar "${row.original.code}"?`,
      'Esta acción eliminará también sus líneas de detalle y pagos, y no se puede deshacer.',
      async ({ close, showError }) => {
        const ok = await deleteItem(row.original.id)
        if (ok) {
          toastSuccess('Registro eliminado', `"${row.original.code}" fue eliminado.`)
          close()
        } else {
          showError(useSaleDeleteStore.getState().error ?? 'No se pudo eliminar el registro.')
        }
      },
      { title: 'Eliminando...' }
    )
  }

  // Si no queda ninguna acción, no mostramos el botón "..."
  if (!canView && !showEdit && !showChangeState && !canDelete && !billing.hasActions) return null

  return (
    <DropdownMenu modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="data-[state=open]:bg-muted flex h-8 w-8 p-0">
                <DotsHorizontalIcon className="h-4 w-4" />
                <span className="sr-only">Abrir menú</span>
              </Button>
            </DropdownMenuTrigger>
          </span>
        </TooltipTrigger>
        <TooltipContent>Más acciones</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-52">
        {canView && (
          <DropdownMenuItem onClick={handleView}>
            Ver detalle{' '}
            <DropdownMenuShortcut>
              <Eye size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {showEdit && (
          <DropdownMenuItem onClick={handleEdit}>
            Editar{' '}
            <DropdownMenuShortcut>
              <Pencil size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        {showChangeState && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              Cambiar estado{' '}
              <DropdownMenuShortcut>
                <Repeat size={16} />
              </DropdownMenuShortcut>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {transitions.map((t) => (
                <DropdownMenuItem key={t.value} onClick={() => void handleChangeStatus(t.value)}>
                  {t.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <BillingMenuItems doc={row.original} actions={billing} showFiles />
        {canDelete && (
          <>
            {(canView || showEdit || showChangeState) && <DropdownMenuSeparator />}
            <DropdownMenuItem onClick={() => void handleDelete()} className="text-red-500!">
              Eliminar{' '}
              <DropdownMenuShortcut>
                <Trash2 size={16} />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
