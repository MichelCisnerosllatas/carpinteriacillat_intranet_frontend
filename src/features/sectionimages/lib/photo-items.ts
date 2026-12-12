import type { SectionItemApiItem } from '@/features/section-items/model/sectionitemget.dto'
import { GROUPED_SECTION_CONFIG } from '../grouped/grouped-section.config'

/**
 * Tipos de item que la WEB muestra con fotos propias (sectionimages con id_section_item):
 * 'showcase' (hero de Servicios) y 'category' (carrusel «Muebles a medida»). Salen de
 * GROUPED_SECTION_CONFIG para no repetir la lista.
 *
 * El resto (stat, step, feature, word, phone...) son textos/números que nunca llevan foto:
 * ej. las estadísticas del banner de Inicio (15+, 500+, 98%). Ofrecerlos como "item" de una
 * foto confundía: el tab Imágenes mostraba un grupo vacío por cada estadística.
 */
const PHOTO_ITEM_TYPES = new Set(Object.values(GROUPED_SECTION_CONFIG).map((c) => c.itemType))

/** Igual que la web (buildItemCategoryCards): un item con key 'category-...' también es tarjeta. */
const CATEGORY_KEY_PREFIX = 'category-'

/** true si el item puede tener fotos propias en la web. */
export function isPhotoItem(item: SectionItemApiItem): boolean {
  return (
    (item.sectionitem_type != null && PHOTO_ITEM_TYPES.has(item.sectionitem_type)) ||
    Boolean(item.sectionitem_key?.startsWith(CATEGORY_KEY_PREFIX))
  )
}
