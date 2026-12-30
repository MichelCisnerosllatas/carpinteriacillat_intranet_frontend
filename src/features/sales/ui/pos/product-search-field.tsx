// src/features/sales/ui/pos/product-search-field.tsx
'use client'

import type { RefObject } from 'react'
import { Plus, Search } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { IconButton } from '@/shared/ui/icon-button'
import { Label } from '@/shared/ui/label'
import {
  ProductServicePickerModal,
  getProductServiceTypeLabel,
  type ProductServiceJoinApiItem,
} from '@/features/products-services'
import { useProductNameSearch } from '../../hooks/useProductNameSearch'
import { AutocompleteInput } from './autocomplete-input'
import { FieldError } from './field-error'
import { NotFoundNotice } from './not-found-notice'
import type { ProductToAdd } from '../../lib/sale-pos'

interface ProductSearchFieldProps {
  inputRef: RefObject<HTMLInputElement | null>
  modalOpen: boolean
  onModalOpenChange: (open: boolean) => void
  onAdd: (product: ProductToAdd) => void
  /** Agrega un ítem libre. `description` = el nombre que se buscó y no existe. */
  onAddFreeLine: (description?: string) => void
  disabled?: boolean
}

/**
 * Buscador de productos/servicios: se escribe, Enter agrega con cantidad 1 y el foco se queda
 * aquí para seguir con el siguiente (flujo de caja). Si el nombre no existe, muestra el aviso con
 * "Agregar como ítem libre" (useProductNameSearch). La lupa abre el catálogo completo.
 */
export function ProductSearchField({
  inputRef,
  modalOpen,
  onModalOpenChange,
  onAdd,
  onAddFreeLine,
  disabled,
}: ProductSearchFieldProps) {
  const search = useProductNameSearch()

  const handlePick = (product: ProductServiceJoinApiItem) => {
    onAdd(product)
    search.clear()
  }

  /** NO EXISTE: se agrega al carrito como ítem libre, con el nombre que se escribió. */
  const handleAddAsFreeLine = () => {
    onAddFreeLine(search.query.trim())
    search.clear()
  }

  const handleModalPick = (product: ProductToAdd) => {
    onAdd(product)
    // Al cerrar, el Dialog devuelve el foco a la lupa; se espera un instante y se manda al
    // buscador para que el cajero siga tecleando el siguiente producto.
    window.setTimeout(() => inputRef.current?.focus(), 50)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="pos-product">
        Producto o servicio <span className="text-muted-foreground text-xs font-normal">(F2)</span>
      </Label>
      <div className="flex gap-2">
        <AutocompleteInput<ProductServiceJoinApiItem>
          id="pos-product"
          inputRef={inputRef}
          query={search.query}
          onQueryChange={search.onChange}
          items={search.items}
          getKey={(p) => p.id}
          renderItem={(p) => (
            <span className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{p.name}</span>
                <span className="text-muted-foreground text-xs">{p.unit ?? 'Sin unidad'}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <Badge variant="secondary" className="text-[10px] font-normal">
                  {getProductServiceTypeLabel(p.type)}
                </Badge>
                <span className="tabular-nums">S/ {Number(p.default_price).toFixed(2)}</span>
              </span>
            </span>
          )}
          onPick={handlePick}
          placeholder="Escribe para buscar y pulsa Enter para agregar..."
          // Si no existe, se avisa abajo (NotFoundNotice) y no en la lista.
          emptyText={search.status === 'searching' ? 'Buscando...' : ''}
          invalid={search.status === 'notFound'}
          disabled={disabled}
        />
        <IconButton
          label="Buscar en el catálogo"
          className="shrink-0"
          disabled={disabled}
          onClick={() => onModalOpenChange(true)}
          icon={<Search />}
        />
        <IconButton
          label="Agregar ítem libre (sin producto del catálogo)"
          className="shrink-0"
          disabled={disabled}
          onClick={() => onAddFreeLine()}
          icon={<Plus />}
        />
      </div>

      {/* NO EXISTE un producto con ese nombre → agregarlo como ítem libre. */}
      {search.status === 'notFound' && (
        <NotFoundNotice
          message={`"${search.query.trim()}" no está en el catálogo.`}
          actionLabel="Agregar como ítem libre"
          actionIcon={<Plus />}
          onAction={handleAddAsFreeLine}
        />
      )}
      {search.status === 'error' && (
        <FieldError message="No se pudo buscar el producto. Revisa tu conexión." />
      )}

      <ProductServicePickerModal
        open={modalOpen}
        onOpenChange={onModalOpenChange}
        showTypeTabs
        onSelect={handleModalPick}
      />
    </div>
  )
}
