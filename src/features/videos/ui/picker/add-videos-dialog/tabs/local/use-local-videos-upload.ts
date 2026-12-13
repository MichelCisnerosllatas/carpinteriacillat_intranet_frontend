'use client'

// Cola de subida de la pestaña «Local» de AddVideosDialog. Vive en el diálogo (no en la pestaña)
// para no perder los archivos al cambiar de pestaña. Sube UN video por petición, uno tras otro
// (POST /video, campo `video_file`), con progreso y cancelación por archivo.

import { useEffect, useRef, useState } from 'react'
import { isCancel } from 'axios'
import { videosService } from '../../../../../services/videos.service'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import { useVideoFileLimits } from '../../../../../hooks/useVideoFileLimits'
import { validateVideoFile } from '../../../../../lib/validate-video-file'
import { useVideoListStore } from '../../../../../stores/useVideoListStore'
import { useVideoSelectStore } from '../../../../../stores/useVideoSelectStore'

export type LocalVideoStatus = 'pending' | 'uploading' | 'done' | 'error' | 'canceled'

export type LocalVideoEntry = {
  id: string
  file: File
  status: LocalVideoStatus
  /** 0..100 mientras sube. */
  progress: number
  error?: string
  /** true = no pasó la validación (tipo / tamaño): no se puede reintentar, solo quitar. */
  invalid?: boolean
  uploaded?: VideoApiItem
}

let counter = 0
const nextId = () => `local-video-${++counter}`

const uploadErrorMessage = (error: any): string => {
  if (isCancel(error)) return 'Subida cancelada.'
  const status = error?.response?.status
  if (status === 413) return 'El archivo es demasiado grande para el servidor.'
  if (error?.code === 'ECONNABORTED') return 'La subida tardó demasiado y se cortó.'
  return error?.response?.data?.message ?? error?.message ?? 'No se pudo subir el video.'
}

export function useLocalVideosUpload() {
  const { limits } = useVideoFileLimits()
  const [entries, setEntries] = useState<LocalVideoEntry[]>([])
  const [isUploading, setIsUploading] = useState(false)
  /** <input type="file"> oculto (vive en el header); el body y el header lo abren con `openPicker`. */
  const inputRef = useRef<HTMLInputElement>(null)
  /** Controlador del video que se está subiendo (solo uno a la vez). */
  const current = useRef<{ id: string; controller: AbortController } | null>(null)
  /** true = se pidió parar la cola (cancelar todo o se cerró el diálogo). */
  const stopQueue = useRef(false)

  // Al desmontar se corta la subida en curso
  useEffect(() => () => { stopQueue.current = true; current.current?.controller.abort() }, [])

  const update = (id: string, patch: Partial<LocalVideoEntry>) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))

  /** Agrega archivos a la cola; los que no pasan tipo/tamaño entran ya con error. */
  const addFiles = (files: File[]) => {
    const next = files.map<LocalVideoEntry>((file) => {
      const message = validateVideoFile(file, limits)
      return message
        ? { id: nextId(), file, status: 'error', progress: 0, error: message, invalid: true }
        : { id: nextId(), file, status: 'pending', progress: 0 }
    })
    setEntries((prev) => [...prev, ...next])
  }

  const remove = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id))

  const retry = (id: string) => update(id, { status: 'pending', progress: 0, error: undefined })

  /** Cancela SOLO el video que se está subiendo; la cola sigue con el siguiente. */
  const cancelCurrent = (id: string) => {
    if (current.current?.id === id) current.current.controller.abort()
  }

  /** Cancela el que sube y deja de subir los que faltan (quedan pendientes). */
  const cancelAll = () => {
    stopQueue.current = true
    current.current?.controller.abort()
  }

  /** Sube los pendientes uno por uno. Devuelve los videos que se subieron bien. */
  const uploadPending = async (): Promise<VideoApiItem[]> => {
    const pending = entries.filter((e) => e.status === 'pending')
    if (pending.length === 0) return []
    stopQueue.current = false
    setIsUploading(true)
    const uploaded: VideoApiItem[] = []

    for (const entry of pending) {
      if (stopQueue.current) break
      const controller = new AbortController()
      current.current = { id: entry.id, controller }
      update(entry.id, { status: 'uploading', progress: 0, error: undefined })
      try {
        const res = await videosService.post(
          { video_file: entry.file, video_state: 1 },
          { signal: controller.signal, onProgress: (percent) => update(entry.id, { progress: percent }) },
        )
        if (res.success && res.data) {
          uploaded.push(res.data)
          update(entry.id, { status: 'done', progress: 100, uploaded: res.data })
        } else {
          update(entry.id, { status: 'error', error: res.message || 'No se pudo subir el video.' })
        }
      } catch (error: any) {
        update(entry.id, isCancel(error)
          ? { status: 'canceled', progress: 0, error: 'Subida cancelada.' }
          : { status: 'error', error: uploadErrorMessage(error) })
      } finally {
        current.current = null
      }
    }

    if (uploaded.length > 0) {
      // El banco cambió: las listas de videos se vuelven a pedir la próxima vez
      useVideoListStore.getState().setForceReload(true)
      useVideoSelectStore.getState().setForceReload(true)
    }
    setIsUploading(false)
    return uploaded
  }

  const clear = () => setEntries([])

  const openPicker = () => { if (!isUploading) inputRef.current?.click() }

  return {
    inputRef,
    openPicker,
    entries,
    limits,
    isUploading,
    pendingCount: entries.filter((e) => e.status === 'pending').length,
    addFiles,
    remove,
    retry,
    cancelCurrent,
    cancelAll,
    uploadPending,
    clear,
  }
}

export type LocalVideosUpload = ReturnType<typeof useLocalVideosUpload>
