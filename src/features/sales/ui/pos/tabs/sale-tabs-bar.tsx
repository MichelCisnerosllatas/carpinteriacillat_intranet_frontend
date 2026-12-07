// src/features/sales/ui/pos/tabs/sale-tabs-bar.tsx
'use client'

import { useEffect } from 'react'
import { useSalePosStore } from '../../../stores/useSalePosStore'
import { useSaleTabsStore } from '../../../stores/useSaleTabsStore'
import { useHorizontalOverflow } from '../../../hooks/useHorizontalOverflow'
import { MAX_SALE_TABS, getTabTitle, type SaleDraft } from '../../../lib/sale-tabs'
import { NewTabButton } from './new-tab-button'
import { SaleTabItem } from './sale-tab-item'
import { TabsScrollButton } from './tabs-scroll-button'

interface SaleTabsBarProps {
  onNewTab: () => void
  onCloseTab: (tabId: string) => void
}

type TabKind = 'empty' | 'client' | 'generic'
const kindOf = (draft: Pick<SaleDraft, 'client' | 'isGenericClient'>): TabKind =>
  draft.client ? 'client' : draft.isGenericClient ? 'generic' : 'empty'

/**
 * Pestañas estilo navegador + botón "+" pegado a la última:
 *   [👤 Juan Pérez 3 ✕][🛒 Nueva venta ✕][👤 María R. 1 ✕] (+)
 * Si no caben, no se ve la barra de scroll: aparecen flechas ‹ › en las esquinas.
 */
export function SaleTabsBar({ onNewTab, onCloseTab }: SaleTabsBarProps) {
  const tabs = useSaleTabsStore((s) => s.tabs)
  const activeTabId = useSaleTabsStore((s) => s.activeTabId)
  const switchTab = useSaleTabsStore((s) => s.switchTab)

  // La pestaña ACTIVA se muestra con los datos EN VIVO de la pantalla (su copia en `tabs` se
  // actualiza recién al cambiar de pestaña).
  const liveClient = useSalePosStore((s) => s.client)
  const liveIsGeneric = useSalePosStore((s) => s.isGenericClient)
  const liveLinesCount = useSalePosStore((s) => s.lines.length)

  const { ref, canScrollLeft, canScrollRight, scrollBy } = useHorizontalOverflow<HTMLDivElement>([
    tabs.length,
  ])

  // La pestaña activa siempre a la vista (ej. al abrir una nueva o con Alt+8).
  useEffect(() => {
    ref.current
      ?.querySelector(`[data-tab-id="${activeTabId}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  }, [activeTabId, tabs.length])

  // Datos de cada pestaña (la activa, en vivo).
  const views = tabs.map((tab) => {
    const active = tab.id === activeTabId
    const draft = active
      ? { client: liveClient, isGenericClient: liveIsGeneric }
      : { client: tab.draft.client, isGenericClient: tab.draft.isGenericClient }
    return {
      tab,
      active,
      draft,
      itemsCount: active ? liveLinesCount : tab.draft.lines.length,
    }
  })

  // ¿Cuántas pestañas tiene cada cliente? (2 o más = punto ámbar en esas pestañas)
  const clientCount = new Map<number, number>()
  views.forEach(({ draft }) => {
    if (draft.client) clientCount.set(draft.client.id, (clientCount.get(draft.client.id) ?? 0) + 1)
  })

  return (
    <div className="flex min-w-0 flex-1 items-end gap-1">
      {/* relative + min-w-0: se encoge si no caben las pestañas; el "+" queda pegado al final. */}
      <div className="relative min-w-0">
        <TabsScrollButton
          direction="left"
          visible={canScrollLeft}
          onClick={() => scrollBy('left')}
        />

        {/* Scroll horizontal SIN barra visible (las flechas la reemplazan). */}
        <div
          ref={ref}
          role="tablist"
          aria-label="Ventas en curso"
          className="flex items-end gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {views.map(({ tab, active, draft, itemsCount }, index) => (
            <SaleTabItem
              key={tab.id}
              tabId={tab.id}
              title={getTabTitle(draft)}
              kind={kindOf(draft)}
              itemsCount={itemsCount}
              shortcutNumber={index < MAX_SALE_TABS ? index + 1 : null}
              duplicated={draft.client ? (clientCount.get(draft.client.id) ?? 0) > 1 : false}
              active={active}
              onSelect={() => switchTab(tab.id)}
              onClose={() => onCloseTab(tab.id)}
            />
          ))}
        </div>

        <TabsScrollButton
          direction="right"
          visible={canScrollRight}
          onClick={() => scrollBy('right')}
        />
      </div>

      <NewTabButton disabled={tabs.length >= MAX_SALE_TABS} onClick={onNewTab} />
    </div>
  )
}
