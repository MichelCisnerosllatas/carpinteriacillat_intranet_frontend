'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Navigation2 } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import { cn } from '@/shared/lib/utils'
import { VISIBILITY_STATES } from '@/shared/config/entity-states'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTableFilterChips, getDateChips } from '@/shared/ui/data-table/filter-chips'
import { DataTableFilterPanel } from '@/shared/ui/data-table/filter-panel'
import { useSectionListStore } from '../../stores/useSectionListStore'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { SectionsGroupTable } from './sections-group-table'
import { SectionStatsBar } from './section-stats-bar'
import type { Section } from '../../data/schema'
import { ErrorState } from '@/widgets/error/error-state'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'

/** Trae todo de una vez (no pagina) — el listado se agrupa por navegación, así que no
 * tiene sentido paginar server-side: se vería una navegación distinta en cada página. */
const GROUPED_PER_PAGE = 100

type NavigationGroup = {
  key: string
  navigationName: string
  navigationUrl: string | null
  navigationOrder: number | null
  sections: Section[]
}

function groupByNavigation(items: Section[]): NavigationGroup[] {
  const map = new Map<string, NavigationGroup>()
  for (const item of items) {
    const key = item.idNavigation != null ? String(item.idNavigation) : 'none'
    if (!map.has(key)) {
      map.set(key, {
        key,
        navigationName: item.navigationName ?? 'Sin navegación',
        navigationUrl: item.navigationUrl,
        navigationOrder: item.navigationOrder,
        sections: [],
      })
    }
    map.get(key)!.sections.push(item)
  }
  // Los grupos se ordenan por `navigation_order` (el orden real de la navegación, el mismo que
  // se usa en el menú del sitio), no alfabéticamente — antes "Galería" podía aparecer primero
  // solo por orden de letras aunque su navegación no fuera la de orden 1. Sin navegación (o sin
  // `navigation_order` definido) queda siempre al final.
  return Array.from(map.values()).sort((a, b) => {
    if (a.navigationOrder == null && b.navigationOrder == null) return a.navigationName.localeCompare(b.navigationName)
    if (a.navigationOrder == null) return 1
    if (b.navigationOrder == null) return -1
    return a.navigationOrder - b.navigationOrder
  })
}

export function SectionsTable() {
  const { items, meta, filters, hasLoaded, isInitialLoading, isFetching, isError, message, load, reset } = useSectionListStore()

  const [search, setSearch]     = useState(filters.search ?? '')
  const [state, setState]       = useState<string>(filters.state !== undefined ? String(filters.state) : 'all')
  const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
  const [dateTo, setDateTo]     = useState(filters.date_to ?? '')
  const [openGroups, setOpenGroups] = useState<string[]>([])
  /** true solo mientras hay un fetch disparado por el usuario (filtro/búsqueda/paginación) — no en la carga automática al entrar al módulo. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching] = useState(false)

  const appliedSearch = useRef(search)

  useEffect(() => { void loadOnEnter(useSectionListStore, { per_page: GROUPED_PER_PAGE, page: 1 }) }, [])

  // "Buscar" es texto libre: se espera a que el usuario deje de escribir (debounce) antes de
  // disparar la petición y encender la barra, para no parpadear en cada tecla.
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search

    const t = window.setTimeout(() => {
      setIsUserFetching(true)
      void load({
        search, state: state === 'all' ? undefined : Number(state),
        date_from: dateFrom, date_to: dateTo,
        per_page: GROUPED_PER_PAGE, page: 1,
      }).finally(() => setIsUserFetching(false))
    }, 500)
    return () => window.clearTimeout(t)
  }, [search])

  // Estado/Fecha son acciones discretas (un clic o una selección), no texto que se esté
  // escribiendo: se disparan de inmediato, sin esperar el debounce de "Buscar".
  const applyFilters = (overrides: { state?: string; dateFrom?: string; dateTo?: string }) => {
    const nextState = overrides.state ?? state
    const nextDateFrom = overrides.dateFrom ?? dateFrom
    const nextDateTo = overrides.dateTo ?? dateTo
    setIsUserFetching(true)
    void load({
      search, state: nextState === 'all' ? undefined : Number(nextState),
      date_from: nextDateFrom, date_to: nextDateTo,
      per_page: GROUPED_PER_PAGE, page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  const handleStateChange = (value: string) => { setState(value); applyFilters({ state: value }) }
  const handleDateFromChange = (value: string) => { setDateFrom(value); applyFilters({ dateFrom: value }) }
  const handleDateToChange = (value: string) => { setDateTo(value); applyFilters({ dateTo: value }) }
  const handleDatesClear = () => { setDateFrom(''); setDateTo(''); applyFilters({ dateFrom: '', dateTo: '' }) }

  const groups = useMemo(() => groupByNavigation(items), [items])

  // Abre por defecto cualquier grupo nuevo que aparezca (ej. tras un filtro), sin volver
  // a abrir uno que el usuario haya colapsado manualmente. Se ajusta durante el render
  // (patrón recomendado por React para derivar estado de un valor que cambia) en vez de
  // un useEffect, para no disparar un set-state síncrono dentro del efecto.
  const groupKeys = groups.map((g) => g.key).join(',')
  const [seenGroupKeys, setSeenGroupKeys] = useState('')
  if (groupKeys !== seenGroupKeys) {
    const prevKeys = seenGroupKeys ? seenGroupKeys.split(',') : []
    const newKeys = groups.map((g) => g.key).filter((k) => !prevKeys.includes(k))
    setSeenGroupKeys(groupKeys)
    if (newKeys.length) setOpenGroups((prev) => [...prev, ...newKeys])
  }

  const activeCount   = items.filter((i) => i.stateValue === 1).length
  const inactiveCount = items.filter((i) => i.stateValue !== 1).length

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch(''); setState('all'); setDateFrom(''); setDateTo('')
    setIsUserFetching(true)
    void load({ search: '', state: undefined, date_from: '', date_to: '', per_page: GROUPED_PER_PAGE, page: 1 }).finally(() => setIsUserFetching(false))
  }

  // Vuelve a pedir la lista con los filtros y la página actuales
  const handleRefresh = () => {
    setIsUserFetching(true)
    void load().finally(() => setIsUserFetching(false))
  }

  const hasActiveFilters = search !== '' || state !== 'all' || dateFrom !== '' || dateTo !== ''

  // Filtros del panel que están puestos (se muestran como etiquetas bajo la barra)
  const filterChips = getDateChips(dateFrom, dateTo, handleDatesClear)

  if (!hasLoaded && !isInitialLoading) {
    return (
      <CircleProgressIndicatorPage/>
    )
  }

  if (isError) {
    return (
      <ErrorState
        isPrimaryLoading={isFetching} 
        title='Error al cargar secciones' 
        message={message?.toString()}
        primaryLabel="Reintentar"
        onPrimaryAction={() => { 
          reset(); 
          void load({ 
            per_page: GROUPED_PER_PAGE, 
            page: 1 
          });
        }}
      />
    )
  }

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <SectionStatsBar total={meta?.total ?? 0} active={activeCount} inactive={inactiveCount} />

      <TableLoadingBar active={isUserFetching} />

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Buscar</span>
          <Input placeholder="Nombre o descripción..." value={search} disabled={isFetching} onChange={(e) => setSearch(e.target.value)} className="h-8 w-full sm:w-[220px]" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Estado</span>
          <Select value={state} disabled={isFetching} onValueChange={handleStateChange}>
            <SelectTrigger className="h-8 w-full sm:w-[155px]"><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              {VISIBILITY_STATES.map((s) => <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DataTableFilterPanel
          activeCount={filterChips.length}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateFromChange={handleDateFromChange}
          onDateToChange={handleDateToChange}
          disabled={isFetching}
        />
        <div className="flex flex-col justify-end">
          <DataTableFilterActions
            onClear={resetFilters}
            onRefresh={handleRefresh}
            hasActiveFilters={hasActiveFilters}
            isFetching={isFetching}
          />
        </div>
      </div>

      <DataTableFilterChips chips={filterChips} disabled={isFetching} />

      {groups.length === 0 ? (
        <div className="flex min-h-[160px] items-center justify-center rounded-lg border text-sm text-muted-foreground">
          No hay secciones para mostrar.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {groups.map((g) => {
            const isOpen = openGroups.includes(g.key)
            return (
              <div key={g.key} className="overflow-hidden rounded-lg border bg-card">
                <Collapsible
                  open={isOpen}
                  onOpenChange={(next) => setOpenGroups((prev) => (next ? [...prev, g.key] : prev.filter((k) => k !== g.key)))}
                >
                  <CollapsibleTrigger asChild>
                    <button type="button" className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40">
                      <Navigation2 className="size-4 shrink-0 text-muted-foreground" />
                      <span className="text-sm font-medium">{g.navigationName}</span>
                      {g.navigationUrl && (
                        <code className="hidden rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground sm:inline">{g.navigationUrl}</code>
                      )}
                      <Badge variant="secondary" className="ml-auto shrink-0 text-xs font-normal">
                        {g.sections.length} sección{g.sections.length === 1 ? '' : 'es'}
                      </Badge>
                      <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="border-t px-3 py-3">
                    <SectionsGroupTable sections={g.sections} />
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
