import { create } from 'zustand'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import { userService } from '@/features/users/services/user.service'
import { getImageUrl } from '@/features/images/lib/image-url'
import type { UserGetRequestDto } from '@/features/users/model/userget.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { User, UserRole, UserStatus } from '@/features/users/data/schema'
import type { UserJoinType } from '@/features/users/model/userjoin.type'

type UserListFilters = UserGetRequestDto

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  users: User[]
  rawUsers: UserJoinType[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: UserListFilters
  currentUser: User | null
  /** false = load() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true: la pantalla vuelve a pedir la lista cada vez que se entra a la ruta. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: UserListFilters) => Promise<boolean>
  /** Trae un solo usuario por id y lo deja en `currentUser` — sin tocar `filters`/`users`/paginación
   * de la lista. Se usa cuando el formulario de edición se abre directo (o se refresca) sin que
   * el store ya tenga esos datos cargados. */
  fetchById: (id: number) => Promise<User | null>
  setCurrentUser: (user: User | null) => void
  reset: () => void
}

const defaultFilters: UserListFilters = {
  page: 1,
  per_page: 10,
  search: '',
  state: undefined,
  role: undefined,
  date_from: '',
  date_to: '',
}

const normalizeRole = (roleName?: string | null): UserRole => {
  const role = (roleName ?? '').toLowerCase()

  if (role.includes('super')) return 'superadmin'
  if (role.includes('admin')) return 'admin'
  if (role.includes('caj')) return 'cashier'
  if (role.includes('manager') || role.includes('ger')) return 'manager'

  return 'admin'
}

const normalizeStatus = (state?: number | null): UserStatus => {
  return state === 1 ? 'active' : 'inactive'
}

const mapUserFromApi = (user: UserJoinType): User => {
  const firstName = user.person?.person_name ?? ''
  const lastName = user.person?.person_lastname ?? ''
  const status = normalizeStatus(user.user_state)

  return {
    id: user.id,
    idPerson: user.person?.id_person ?? null,
    idRole: user.role?.id_rol ?? null,
    idTypeDoc: user.person?.id_typedoc ?? null,

    firstName,
    lastName,
    username: `${firstName} ${lastName}`.trim() || user.email,
    email: user.email,
    personEmail: user.person?.person_email ?? null,
    authProvider: user.registration_provider ?? 'password',

    typeDocName: user.person?.type_doc?.typedoc_name ?? 'Sin documento',
    documentNumber: user.person?.person_numdoc ?? '-',

    photoUrl: user.person?.photo_url ? getImageUrl(user.person.photo_url) : null,
    photoPath: user.person?.photo_url || null,

    status,
    statusLabel: status === 'active' ? 'Activo' : 'Inactivo',

    role: normalizeRole(user.role?.role_name),
    roleLabel: user.role?.role_name ?? 'Sin rol',

    allBranches: Boolean(user.all_branches),
    defaultBranchId: user.default_branch_id ?? null,
    branches: (user.branches ?? []).map((b) => ({ id: b.id, name: b.name, isDefault: Boolean(b.is_default) })),

    // Valor crudo (columna propia, hora de Perú): la UI lo formatea con '@/shared/lib/date'.
    createdAt: user.user_created_at,
    updatedAt: user.user_updated_at,
  }
}

export const useUserListStore = create<State & Action>((set, get) => ({
  hasLoaded: false,
  isInitialLoading: false,
  isFetching: false,
  isError: false,
  message: null,
  users: [],
  rawUsers: [],
  links: null,
  meta: null,
  filters: defaultFilters,
  currentUser: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),
  setCurrentUser: (user) => set({ currentUser: user }),

  fetchById: async (id) => {
    try {
      const response = await userService.get({ id, per_page: 1 })
      const found = response.success ? response.data[0] : undefined
      if (!found) return null

      const mapped = mapUserFromApi(found)
      set({ currentUser: mapped })
      return mapped
    } catch {
      return null
    }
  },

  load: async (params = {}) => {
    if (get().isFetching) return false
    if (!get().forceReload && get().hasLoaded) return true
    const nextFilters = {
      ...get().filters,
      ...params,
    }

    set({ filters: nextFilters,
      isFetching: true })

    try {
      const response = await userService.get(nextFilters)

      if (!response.success) {
        throw new Error(response.message || 'No se pudo cargar la lista de usuarios.')
      }

      set({
        hasLoaded: true,
        isInitialLoading: false,
        isFetching: false,
        isError: false,
        message: response.message,
        rawUsers: response.data,
        users: response.data.map(mapUserFromApi),
        links: response.links,
        meta: response.meta,
        filters: {
          ...nextFilters,
          page: response.meta?.current_page ?? nextFilters.page,
          per_page: response.meta?.per_page ?? nextFilters.per_page,
        },
      })

      return true
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? 'No se pudo cargar la lista de usuarios.'

      set({
        hasLoaded: true,
        isInitialLoading: false,
        isFetching: false,
        isError: true,
        message,
      })

      return false
    }
  },

  reset: () => {
    set({
      hasLoaded: false,
      isInitialLoading: false,
      isFetching: false,
      isError: false,
      message: null,
      users: [],
      rawUsers: [],
      links: null,
      meta: null,
      filters: defaultFilters,
    })
  },
}))

// Para no pedir la lista dos veces seguidas (ver loadOnEnter).
trackListLoads(useUserListStore)
