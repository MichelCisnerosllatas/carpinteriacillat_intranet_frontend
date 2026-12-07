// src/features/sales/lib/sale-tabs/get-tab-title.ts
import type { SaleDraft, SaleTab } from './types'

type TitleInput = Pick<SaleDraft, 'client' | 'isGenericClient'>

/** Texto de una pestaña que todavía no tiene cliente. */
export const EMPTY_TAB_TITLE = 'Nueva venta'

/** Nombre que se ve en la pestaña: el cliente elegido, "Cliente varios" o "Nueva venta". */
export function getTabTitle({ client, isGenericClient }: TitleInput): string {
  if (client) return client.name
  if (isGenericClient) return 'Cliente varios'
  return EMPTY_TAB_TITLE
}

/** ¿La venta tiene algo escrito? Se usa para pedir confirmación antes de cerrar la pestaña. */
export function hasDraftContent(draft: SaleDraft): boolean {
  return draft.lines.length > 0 || draft.client !== null || draft.observation.trim() !== ''
}

/**
 * ¿En qué OTRA pestaña está este cliente? (para avisar "ya tiene una venta abierta").
 * `drafts` = la venta de cada pestaña, con la activa ya al día.
 */
export function findTabWithClient(
  tabs: SaleTab[],
  clientId: number,
  excludeTabId: string
): SaleTab | null {
  return tabs.find((tab) => tab.id !== excludeTabId && tab.draft.client?.id === clientId) ?? null
}
