// src/features/sales/lib/sale-tabs/confirm-pending-sales.ts
// OJO: usa SweetAlert (solo navegador). Por eso NO se exporta en el index.ts de esta carpeta
// (ese index lo importan stores y storage). Importarlo directo desde los hooks.
import { Swal, baseSwal, swalConfirm } from '@/shared/lib/swal'

/** Lo que elige el usuario en el modal. */
export type PendingSalesChoice = 'continue' | 'new' | 'discard'

/** Una venta sin terminar, como se lista en el modal. */
export type PendingSaleSummary = { title: string; itemsCount: number }

/** Se listan hasta 5; el resto se resume como "y N más". */
const MAX_LISTED = 5
const DANGER_COLOR = 'oklch(0.577 0.245 27.325)'

/** Los nombres vienen de la BD: se escapan antes de meterlos en el HTML del modal. */
const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const itemsLabel = (count: number) =>
  count === 0 ? 'sin productos' : count === 1 ? '1 producto' : `${count} productos`

const buildList = (sales: PendingSaleSummary[]): string => {
  const items = sales
    .slice(0, MAX_LISTED)
    .map(
      (sale) =>
        `<li>• <b class="text-foreground">${escapeHtml(sale.title)}</b> <span class="opacity-70">(${itemsLabel(sale.itemsCount)})</span></li>`
    )
    .join('')
  const rest = sales.length > MAX_LISTED ? `<li>y ${sales.length - MAX_LISTED} más…</li>` : ''
  return `<ul class="m-0 inline-block list-none p-0 text-left leading-7">${items}${rest}</ul>`
}

/**
 * Modal al entrar a "Realizar venta" cuando quedaron ventas sin terminar:
 *
 *        ⓘ Tienes 3 ventas sin terminar
 *          • Juan Pérez (3 productos)
 *          • Cliente varios (1 producto)
 *   [Continuar con ellas] [Empezar venta nueva] [Descartar todas]
 *
 * NO se puede ignorar: no se cierra con clic afuera ni con Esc, hay que elegir.
 * "Descartar todas" pide una segunda confirmación; si se arrepiente, vuelve a este modal.
 */
export async function confirmPendingSales(
  sales: PendingSaleSummary[]
): Promise<PendingSalesChoice> {
  const count = sales.length
  const muted = getComputedStyle(document.documentElement).getPropertyValue('--muted-foreground')

  // Bucle: solo sale cuando hay una elección definitiva.
  while (true) {
    const result = await baseSwal({
      icon: 'info',
      title: count === 1 ? 'Tienes 1 venta sin terminar' : `Tienes ${count} ventas sin terminar`,
      html: `${buildList(sales)}<p class="mt-3 text-xs">Se guardaron automáticamente en este equipo.</p>`,
      // Los 3 botones: confirmar = continuar, deny = nueva, cancel = descartar.
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Continuar con ellas',
      denyButtonText: 'Empezar venta nueva',
      cancelButtonText: 'Descartar todas',
      denyButtonColor: muted.trim(),
      cancelButtonColor: DANGER_COLOR,
      // No se puede cerrar sin elegir.
      allowOutsideClick: false,
      allowEscapeKey: false,
    })

    if (result.isConfirmed) return 'continue'
    if (result.isDenied) return 'new'

    // Solo "Descartar todas" cierra con 'cancel'. Cualquier otro cierre (ej. otro modal que lo
    // reemplazó) se toma como "continuar", que no borra nada.
    if (result.dismiss !== Swal.DismissReason.cancel) return 'continue'

    const sure = await swalConfirm({
      title: '¿Descartar todas las ventas sin terminar?',
      text: 'Se borrarán los clientes y productos de todas las pestañas. No se puede deshacer.',
      confirmText: 'Sí, descartar',
      cancelText: 'No, volver',
      danger: true,
    })
    if (sure) return 'discard'
    // "No, volver" → se vuelve a mostrar el modal principal.
  }
}
