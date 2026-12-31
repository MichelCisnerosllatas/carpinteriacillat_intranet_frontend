// src/features/company/settings/ui/form/billing-sync-status.tsx
import { AlertTriangle, CircleCheck, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { useCompanySettingStore } from '../../stores/useCompanySettingStore'

interface BillingSyncStatusProps {
  canUpdate: boolean
  /** Se está guardando el formulario. */
  disabled: boolean
}

/** Dice si los comprobantes ya salen con los datos guardados y, si no, permite reintentar. */
export function BillingSyncStatus({ canUpdate, disabled }: BillingSyncStatusProps) {
  const { data, isSyncing, syncBilling } = useCompanySettingStore()
  if (!data) return null

  const { status, message, syncedAt } = data.billingSync

  if (status === 'sincronizado') {
    return (
      <p className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
        <CircleCheck className="size-4 shrink-0" />
        Actualizado en facturación{syncedAt ? ` · ${syncedAt}` : ''}
      </p>
    )
  }

  const handleSync = async () => {
    const error = await syncBilling()
    if (error) toastError('No se actualizó en facturación', error)
    else toastSuccess('Facturación actualizada', 'Los próximos comprobantes saldrán con estos datos.')
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-lg border border-yellow-500 bg-yellow-50 p-3 text-yellow-800 sm:flex-row sm:items-center dark:bg-yellow-950 dark:text-yellow-300"
    >
      <AlertTriangle className="hidden size-4 shrink-0 sm:block" />
      <div className="flex-1 text-sm">
        <p className="font-medium">
          {status === 'error'
            ? 'No se pudo actualizar en facturación'
            : 'Estos datos todavía no están en facturación'}
        </p>
        <p>
          {status === 'error' && message
            ? message
            : 'Los comprobantes pueden salir con datos anteriores.'}
        </p>
      </div>
      {/* Envía lo que ya está guardado. La primera vez faltan datos: primero hay que guardar. */}
      {canUpdate && status !== null && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isSyncing || disabled}
          onClick={() => void handleSync()}
        >
          {isSyncing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          {isSyncing ? 'Actualizando…' : status === 'error' ? 'Reintentar' : 'Actualizar ahora'}
        </Button>
      )}
    </div>
  )
}
