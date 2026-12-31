import type { StoreApi } from 'zustand'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { type ListState, waitUntilIdle } from './list-freshness'

/** Si el listado tarda más que esto, no se sigue esperando (termina de cargar por detrás). */
const MAX_WAIT_MS = 10_000

/**
 * Actualiza un listado después de guardar, para que ya esté listo al volver a él.
 *
 * Nunca falla: lo que se guardó ya está guardado, así que un problema con el listado no debe verse
 * como un error al guardar. Sin permiso para ver el listado, no se pide.
 */
export async function refreshList<T extends ListState>(
  store: StoreApi<T>,
  permission: string | string[]
): Promise<void> {
  if (!hasPermission(useAuthStore.getState().session, permission)) return

  const refresh = async () => {
    await waitUntilIdle(store) // una carga que empezó antes de guardar no trae el cambio
    await store.getState().load()
  }
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS))
  await Promise.race([refresh().catch(() => undefined), timeout])
}
