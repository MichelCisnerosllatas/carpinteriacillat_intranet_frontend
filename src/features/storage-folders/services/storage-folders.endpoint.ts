import { SERVER_FOLDERS_API } from '../lib/server-storage'

export const STORAGE_FOLDERS_ENDPOINTS = {
  v1: {
    get:    '/v1/intranet/storage/folders',
    all:    '/v1/intranet/storage/folders/all',
    post:   '/v1/intranet/storage/folders',
    patch:  '/v1/intranet/storage/folders',
    delete: '/v1/intranet/storage/folders',
  },
}

/** Públicos, Privados y Facturación: solo la pantalla "Carpetas y archivos". */
export const SERVER_FOLDERS_ENDPOINTS = {
  v1: {
    get:    SERVER_FOLDERS_API,
    all:    `${SERVER_FOLDERS_API}/all`,
    post:   SERVER_FOLDERS_API,
    patch:  SERVER_FOLDERS_API,
    delete: SERVER_FOLDERS_API,
  },
}
