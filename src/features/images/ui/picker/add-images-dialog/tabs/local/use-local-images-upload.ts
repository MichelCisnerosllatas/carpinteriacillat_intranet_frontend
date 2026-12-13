'use client'

// Cola de subida de la pestaña «Local» de AddImagesDialog. Vive en el diálogo (no en la pestaña)
// para que los archivos no se pierdan al cambiar de pestaña (Radix desmonta la pestaña inactiva).
// Sube UNA imagen por petición (POST /v1/intranet/image, campo `image`): así un archivo que falla
// no tumba a los demás y cada uno muestra su propio estado.

import { useEffect, useRef, useState } from 'react'
import { MEDIA_SETTING_DEFAULTS, useMediaSettingStore } from '@/features/media-settings'
import { imagesService } from '../../../../../services/images.service'
import type { ImageApiItem } from '../../../../../model/imageget.dto'

export type LocalImageStatus = 'pending' | 'uploading' | 'done' | 'error'

export type LocalImageEntry = {
  id: string
  file: File
  preview: string
  status: LocalImageStatus
  error?: string
  /** true = no pasó la validación (tipo / tamaño): no se puede reintentar, solo quitar. */
  invalid?: boolean
  uploaded?: ImageApiItem
}

let counter = 0
const nextId = () => `local-img-${++counter}`

/**
 * El backend guarda el archivo con el nombre que se le manda (slug): dos fotos llamadas igual en la
 * misma carpeta se pisarían. Se agrega un sufijo corto para que cada subida tenga nombre propio.
 */
const uniqueName = (file: File) => {
  const base = file.name.replace(/\.[^/.]+$/, '').trim() || 'imagen'
  return `${base}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

export function useLocalImagesUpload() {
  const { data: mediaSetting, load: loadMediaSetting } = useMediaSettingStore()
  const [entries, setEntries] = useState<LocalImageEntry[]>([])
  const [folder, setFolder] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  /** Copia de `entries` solo para liberar las vistas previas al desmontar. */
  const entriesRef = useRef(entries)
  /** <input type="file"> oculto (vive en el header); el body y el header lo abren con `openPicker`. */
  const inputRef = useRef<HTMLInputElement>(null)

  const maxMb = mediaSetting?.imageMaxMb ?? MEDIA_SETTING_DEFAULTS.imageMaxMb

  useEffect(() => { void loadMediaSetting() }, [])
  useEffect(() => { entriesRef.current = entries }, [entries])
  // Libera las vistas previas al desmontar
  useEffect(() => () => entriesRef.current.forEach((e) => URL.revokeObjectURL(e.preview)), [])

  const update = (id: string, patch: Partial<LocalImageEntry>) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))

  /** Agrega archivos a la cola. Los que no son imagen o pasan el límite entran ya con error. */
  const addFiles = (files: File[]) => {
    const next = files.map<LocalImageEntry>((file) => {
      const base = { id: nextId(), file, preview: URL.createObjectURL(file) }
      if (!file.type.startsWith('image/')) return { ...base, status: 'error', invalid: true, error: 'No es una imagen.' }
      if (file.size > maxMb * 1024 * 1024) return { ...base, status: 'error', invalid: true, error: `Pesa más de ${maxMb} MB.` }
      return { ...base, status: 'pending' }
    })
    setEntries((prev) => [...prev, ...next])
  }

  const remove = (id: string) =>
    setEntries((prev) => {
      const entry = prev.find((e) => e.id === id)
      if (entry) URL.revokeObjectURL(entry.preview)
      return prev.filter((e) => e.id !== id)
    })

  /** Sube los pendientes uno por uno. Devuelve las imágenes que se subieron bien. */
  const uploadPending = async (): Promise<ImageApiItem[]> => {
    const pending = entries.filter((e) => e.status === 'pending')
    if (pending.length === 0) return []
    setIsUploading(true)
    const uploaded: ImageApiItem[] = []
    for (const entry of pending) {
      update(entry.id, { status: 'uploading', error: undefined })
      try {
        const name = uniqueName(entry.file)
        const title = entry.file.name.replace(/\.[^/.]+$/, '')
        const res = await imagesService.post({
          image: entry.file,
          image_name: name,
          image_title: title,
          image_alt: title,
          folder: folder.trim() || undefined,
        })
        if (res.success && res.data) {
          uploaded.push(res.data)
          update(entry.id, { status: 'done', uploaded: res.data })
        } else {
          update(entry.id, { status: 'error', error: res.message || 'No se pudo subir.' })
        }
      } catch (error: any) {
        const message = error?.response?.status === 413
          ? 'El servidor rechazó el archivo por su tamaño.'
          : error?.response?.data?.message ?? error?.message ?? 'No se pudo subir.'
        update(entry.id, { status: 'error', error: message })
      }
    }
    setIsUploading(false)
    return uploaded
  }

  /** Vuelve a poner en cola un archivo que falló al subir (no los inválidos por tipo/tamaño). */
  const retry = (id: string) => update(id, { status: 'pending', error: undefined })

  const clear = () => {
    entries.forEach((e) => URL.revokeObjectURL(e.preview))
    setEntries([])
    setFolder('')
  }

  const openPicker = () => { if (!isUploading) inputRef.current?.click() }

  return {
    inputRef,
    openPicker,
    entries,
    folder,
    setFolder,
    isUploading,
    maxMb,
    pendingCount: entries.filter((e) => e.status === 'pending').length,
    addFiles,
    remove,
    retry,
    uploadPending,
    clear,
  }
}

export type LocalImagesUpload = ReturnType<typeof useLocalImagesUpload>
