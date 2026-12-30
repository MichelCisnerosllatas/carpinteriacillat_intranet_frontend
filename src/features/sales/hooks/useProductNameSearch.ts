// src/features/sales/hooks/useProductNameSearch.ts
'use client'

import { useEffect, useRef, useState } from 'react'
import {
  productsServicesService,
  useProductServiceSelectStore,
  type ProductServiceJoinApiItem,
} from '@/features/products-services'

/**
 * Estado de la búsqueda:
 *  - idle:      campo vacío
 *  - searching: buscando en la base de datos
 *  - found:     SÍ hay productos con ese nombre (ver `items`)
 *  - notFound:  NO hay ninguno (la pantalla ofrece agregarlo como ítem libre)
 *  - error:     falló la conexión
 */
export type ProductSearchStatus = 'idle' | 'searching' | 'found' | 'notFound' | 'error'

const MAX_RESULTS = 8
const WAIT_MS = 300

/** Para comparar sin importar mayúsculas ni tildes: "Mesón" → "meson". */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const filtrarPorNombre = (productos: ProductServiceJoinApiItem[], nombre: string) => {
  const buscado = normalizar(nombre)
  return productos.filter((p) => normalizar(p.name).includes(buscado)).slice(0, MAX_RESULTS)
}

/** Busca en toda la tabla de productos y servicios activos. Lista vacía = no existe. */
async function buscarProductosRegistrados(nombre: string): Promise<ProductServiceJoinApiItem[]> {
  const res = await productsServicesService.getList({ search: nombre, status: 1, per_page: 100 })
  // El backend también busca en la descripción: aquí interesa solo el nombre.
  return filtrarPorNombre(res.data, nombre)
}

/**
 * Buscador de productos por NOMBRE de "Realizar venta".
 *
 * EMPIEZA A LEER POR `buscar`: ahí está la condición "si existe / si no existe".
 */
export function useProductNameSearch() {
  // Los primeros 100 productos, ya cargados: dan sugerencias al instante mientras responde
  // la base de datos.
  const { options, load } = useProductServiceSelectStore()

  const [query, setQuery] = useState('')
  const [items, setItems] = useState<ProductServiceJoinApiItem[]>([])
  const [status, setStatus] = useState<ProductSearchStatus>('idle')

  const timerRef = useRef<number | undefined>(undefined)
  // Número de la última búsqueda: si llega la respuesta de una anterior, se ignora.
  const searchIdRef = useRef(0)

  const cancelarBusqueda = () => {
    window.clearTimeout(timerRef.current)
    searchIdRef.current += 1
  }

  useEffect(() => {
    void load()
    return cancelarBusqueda
  }, [])

  // ═════════════════════════════════════════════════════════════════════
  // BUSCAR PRODUCTO POR NOMBRE
  // ═════════════════════════════════════════════════════════════════════

  const buscar = async (nombre: string) => {
    const miBusqueda = searchIdRef.current
    try {
      const productos = await buscarProductosRegistrados(nombre)
      if (miBusqueda !== searchIdRef.current) return // el texto ya cambió

      // ¿Existe?
      if (productos.length > 0) siExiste(productos)
      else siNoExiste()
    } catch {
      if (miBusqueda === searchIdRef.current) setStatus('error')
    }
  }

  /** SÍ EXISTE: se muestran como sugerencias; Enter o clic agrega el elegido al carrito. */
  const siExiste = (productos: ProductServiceJoinApiItem[]) => {
    setItems(productos)
    setStatus('found')
  }

  /** NO EXISTE: ProductSearchField muestra el aviso con el botón "Agregar como ítem libre". */
  const siNoExiste = () => {
    setItems([])
    setStatus('notFound')
  }

  // ═════════════════════════════════════════════════════════════════════

  /** Cada vez que se escribe: muestra lo ya cargado y busca en la base de datos. */
  const onChange = (texto: string) => {
    cancelarBusqueda()
    setQuery(texto)

    const nombre = texto.trim()
    if (!nombre) {
      setItems([])
      setStatus('idle')
      return
    }

    setItems(filtrarPorNombre(options, nombre))
    setStatus('searching')
    timerRef.current = window.setTimeout(() => void buscar(nombre), WAIT_MS)
  }

  return { query, items, status, onChange, clear: () => onChange('') }
}
