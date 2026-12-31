'use client'

import { Ban } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { DataTableBulkActions } from '@/shared/ui/data-table/bulk-actions'
import type { Sale } from '../../data/schema'
import { useVoidMany } from '../../hooks/useVoidMany'

interface VoidManyBarProps {
  sales: Sale[]
  /** Cambia las ventas marcadas en la tabla. */
  onSelect: (sales: Sale[]) => void
}

/** Barra de abajo en "Ventas facturadas" cuando hay ventas marcadas. */
export function VoidManyBar({ sales, onSelect }: VoidManyBarProps) {
  const { anularVarias } = useVoidMany({ onSelect })

  return (
    <DataTableBulkActions selectedCount={sales.length} onClear={() => onSelect([])}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void anularVarias(sales)}
        className="h-7 gap-1.5 px-2 text-red-400 hover:bg-red-950 hover:text-red-300 dark:text-red-600 dark:hover:bg-red-50 dark:hover:text-red-700 pointer-coarse:h-9 pointer-coarse:px-3"
      >
        <Ban className="size-3.5" />
        Anular en SUNAT
      </Button>
    </DataTableBulkActions>
  )
}
