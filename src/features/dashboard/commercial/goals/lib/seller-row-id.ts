import type { CommercialSellerDto } from '../model/goals.dto'

/** "Sin vendedor" llega con user_id null: se le da un id propio para poder seleccionarlo. */
export function sellerRowId(seller: Pick<CommercialSellerDto, 'user_id'>): string {
  return seller.user_id === null ? 'sin-vendedor' : String(seller.user_id)
}

export type SellerSortMode = 'amount' | 'progress'

/** Orden local (no pide datos). Los que no tienen meta (avance null) van al final por avance. */
export function sortSellers(items: CommercialSellerDto[], mode: SellerSortMode): CommercialSellerDto[] {
  if (mode === 'amount') return items
  return [...items].sort((a, b) => (b.progress_pct ?? -1) - (a.progress_pct ?? -1))
}
