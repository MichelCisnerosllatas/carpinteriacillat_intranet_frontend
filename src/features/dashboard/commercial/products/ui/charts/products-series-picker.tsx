'use client'

import { useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import type { Currency } from '@/shared/ui/dashboard'
import type { ProductsTrendProductDto } from '../../model/products.dto'
import { formatAmount } from '@/features/dashboard/shared/lib/formatters'

type Props = {
  /** Candidatos a graficar (top anual que manda el backend). */
  options: ProductsTrendProductDto[]
  /** Claves que el backend graficó (selected_keys de la respuesta). */
  selectedKeys: string[]
  maxSeries: number
  currency: Currency
  onChange: (keys: string[]) => void
}

// Selector de series de "Evolución de productos" con BUSCADOR (spec V4 §4.1): de 2 a 5 productos a
// la vez (límite del backend). "Top 5 anual" vuelve a la selección automática.
export function ProductsSeriesPicker({ options, selectedKeys, maxSeries, currency, onChange }: Props) {
  const [search, setSearch] = useState('')
  const term = search.trim().toLowerCase()
  const filtered = term ? options.filter((option) => option.name.toLowerCase().includes(term)) : options

  const toggle = (key: string, checked: boolean) => {
    if (checked) onChange([...selectedKeys, key].slice(0, maxSeries))
    else onChange(selectedKeys.filter((item) => item !== key))
  }

  return (
    <fieldset className='flex flex-col gap-2 rounded-lg border p-3'>
      <legend className='px-1 text-xs font-medium'>
        Productos a comparar ({selectedKeys.length} de máx. {maxSeries})
      </legend>
      <div className='relative'>
        <Search className='text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4' aria-hidden='true' />
        <Input
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Buscar producto o servicio'
          aria-label='Buscar producto o servicio'
          className='h-9 pl-8'
        />
      </div>
      <div className='grid gap-1.5 sm:grid-cols-2'>
        {filtered.map((option) => {
          const checked = selectedKeys.includes(option.key)
          const id = `product-series-${option.key}`
          return (
            <div key={option.key} className='flex min-h-9 items-center gap-2 text-sm'>
              <Checkbox
                id={id}
                checked={checked}
                // Al llegar al máximo, solo se pueden quitar productos.
                disabled={!checked && selectedKeys.length >= maxSeries}
                onCheckedChange={(value) => toggle(option.key, value === true)}
              />
              <Label htmlFor={id} className='min-w-0 flex-1 cursor-pointer font-normal'>
                <span className='truncate' title={option.name}>
                  {option.name}
                </span>
                <span className='text-muted-foreground ml-auto shrink-0 text-xs tabular-nums'>
                  {option.type_label} · {formatAmount(option.total, currency)}
                </span>
              </Label>
            </div>
          )
        })}
        {filtered.length === 0 && <p className='text-muted-foreground text-xs'>Ningún producto coincide con la búsqueda.</p>}
      </div>
      <div>
        <Button type='button' variant='ghost' size='sm' onClick={() => onChange([])}>
          <RotateCcw className='h-4 w-4' /> Top 5 anual
        </Button>
      </div>
    </fieldset>
  )
}
