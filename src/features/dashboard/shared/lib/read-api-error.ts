import { isAxiosError } from 'axios'

export type DashboardApiError = {
  /** Código HTTP si la respuesta llegó (401, 403, 422...). */
  status: number | null
  message: string
}

// Convierte cualquier error (axios, Error o desconocido) en un mensaje legible para la UI.
// Se usa con `catch (error: unknown)` para no recurrir a `any`.
export function readApiError(error: unknown, fallback = 'No se pudo cargar el dashboard.'): DashboardApiError {
  if (isAxiosError<{ message?: string }>(error)) {
    return {
      status: error.response?.status ?? null,
      message: error.response?.data?.message ?? error.message ?? fallback,
    }
  }
  if (error instanceof Error) return { status: null, message: error.message || fallback }
  return { status: null, message: fallback }
}
