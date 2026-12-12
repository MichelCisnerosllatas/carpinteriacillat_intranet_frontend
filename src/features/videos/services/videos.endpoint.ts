const BASE = '/v1/intranet/video'

export const VIDEOS_ENDPOINTS = {
  v1: {
    get:     BASE,
    post:    BASE,
    put:     (id: number) => `${BASE}/${id}`,
    patch:   (id: number) => `${BASE}/${id}`,
    delete:  (id: number) => `${BASE}/${id}`,
    getById: (id: number) => `${BASE}/${id}`,
  },
}
