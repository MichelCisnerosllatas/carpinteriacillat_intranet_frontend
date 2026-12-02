'use client'

import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import type { DashboardPageKey } from '@/shared/config/dashboard-views'
import type { BlockAvailabilityStatus, DashboardPageBaseDto, WithMeta } from '../model/dashboard-page.dto'
import { getBlockWidgets } from './dashboard-page-blocks'
import type { PageStore } from './use-dashboard-page'

/**
 * Estado de UN bloque para pintarlo (estados diferenciados del spec V4 §8):
 *   loading     → esqueleto (primera carga o recarga de ese bloque)
 *   error       → error + reintentar
 *   unavailable → el backend dijo unavailable / not_applicable: se muestra el MOTIVO (nunca ceros)
 *   ready       → datos (available o partial; con partial `notice` trae el aviso)
 */
export type BlockView<B> =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'unavailable'; status: BlockAvailabilityStatus; reason: string }
  | { state: 'ready'; block: B; notice: string | null }

/** Lo que devuelve useBlockView: si se monta (sin huecos) y cómo se ve. */
export type BlockSlot<B> = { visible: boolean; view: BlockView<B> }

type BlockOf<T, K extends keyof T> = NonNullable<T[K]>

/**
 * Selecciona UN bloque de la página con selectores estrechos (solo re-renderiza si ESE bloque cambia).
 * - Antes de la primera respuesta: visible solo si el rol tiene los widgets del bloque (tabla del contrato).
 * - Después: visible solo si el bloque está en `page.authorized_blocks` (lo decide el backend).
 */
export function useBlockView<T extends DashboardPageBaseDto, K extends keyof T & string>(
  store: PageStore<T>,
  pageKey: DashboardPageKey,
  key: K
): BlockSlot<BlockOf<T, K>> {
  const session = useAuthStore((state) => state.session)
  const authorized = store((state) => (state.data ? state.data.page.authorized_blocks.includes(key) : null))
  const block = store((state) => (state.data ? state.data[key] : undefined))
  const isRefreshing = store((state) => state.refreshingBlocks.includes(key))
  const isFailed = store((state) => state.failedBlocks.includes(key))
  const pageFailed = store((state) => state.isError && !state.data)
  const message = store((state) => state.message)

  // Sin respuesta todavía: se decide con los permisos de la sesión.
  if (authorized === null) {
    const widgets = getBlockWidgets(pageKey, key)
    const expected = widgets.length > 0 && widgets.every((widget) => hasPermission(session, widget))
    return { visible: expected && !pageFailed, view: { state: 'loading' } }
  }
  if (!authorized) return { visible: false, view: { state: 'loading' } }

  if (isFailed) return { visible: true, view: { state: 'error', message: message ?? 'No se pudo cargar este bloque.' } }
  if (isRefreshing || block === undefined || block === null) return { visible: true, view: { state: 'loading' } }

  const availability = (block as unknown as Partial<WithMeta>).meta?.availability
  if (availability && (availability.status === 'unavailable' || availability.status === 'not_applicable')) {
    return {
      visible: true,
      view: { state: 'unavailable', status: availability.status, reason: availability.reason ?? 'Dato no disponible.' },
    }
  }

  return {
    visible: true,
    view: {
      state: 'ready',
      block: block as BlockOf<T, K>,
      notice: availability?.status === 'partial' ? availability.reason : null,
    },
  }
}
