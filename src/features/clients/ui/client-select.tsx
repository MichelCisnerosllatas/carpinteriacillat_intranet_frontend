'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Check, ChevronsUpDown, Loader2, RefreshCw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { useClientSelectStore } from '../stores/useClientSelectStore'
import { clientsService } from '../services/clients.service'
import type { ClientJoinApiItem } from '../model/clientget.dto'

interface ClientSelectProps {
  value?: number | null
  onValueChange: (value: number | null) => void
  placeholder?: string
  disabled?: boolean
  showAll?: boolean
  /** Clases del botón (ej. `h-8` en una barra de filtros). */
  className?: string
}

export function ClientSelect({
  value,
  onValueChange,
  placeholder = 'Seleccionar cliente...',
  disabled,
  showAll = false,
  className,
}: ClientSelectProps) {
  const [open, setOpen] = useState(false)
  const { options, isLoading, isError, load, setForceReload } = useClientSelectStore()
  // El id ya asignado (ej. al editar) puede quedar fuera de `options` — filtra solo activos y
  // trae hasta 100 — así que si no aparece ahí, se busca ese cliente puntual por su id.
  const [fallback, setFallback] = useState<ClientJoinApiItem | null>(null)

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (isLoading || value == null) return
    if (options.some((o) => o.id === value)) return
    if (fallback?.id === value) return
    let cancelled = false
    clientsService.getById(value).then((res) => {
      if (!cancelled && res.success) setFallback(res.data)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [value, isLoading, options])

  const selected = value != null ? (options.find((o) => o.id === value) ?? (fallback?.id === value ? fallback : undefined)) : null
  const label = selected ? selected.business_name : value === null && showAll ? 'Todos' : placeholder

  if (isError)
    return (
      <div className={cn('border-destructive/40 bg-background grid h-9 w-full grid-cols-2 items-center rounded-md border px-3 text-sm', className)}>
        <span className="text-destructive flex items-center gap-1.5 text-xs">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          Error al cargar
        </span>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => { setForceReload(true); load() }}
            className="group text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
            Reintentar
          </button>
        </div>
      </div>
    )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled || isLoading}
          className={cn('h-9 w-full justify-between text-sm font-normal', className)}
        >
          {isLoading ? (
            <span className="text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Cargando...
            </span>
          ) : (
            <span className={cn('truncate', !selected && value !== null && 'text-muted-foreground')}>
              {label}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar cliente..." />
          <CommandList>
            <CommandEmpty>Sin resultados.</CommandEmpty>
            <CommandGroup>
              {showAll && (
                <CommandItem value="__all__" onSelect={() => { onValueChange(null); setOpen(false) }}>
                  <Check className={cn('mr-2 h-4 w-4', value === null ? 'opacity-100' : 'opacity-0')} />
                  Todos
                </CommandItem>
              )}
              {options.map((opt) => (
                <CommandItem
                  key={opt.id}
                  value={opt.business_name}
                  onSelect={() => { onValueChange(opt.id); setOpen(false) }}
                >
                  <Check className={cn('mr-2 h-4 w-4', value === opt.id ? 'opacity-100' : 'opacity-0')} />
                  {opt.business_name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
