import { create } from 'zustand'
import {
  addInstallment,
  isEqualSplit,
  splitEqually,
  validateInstallments,
  type Installment,
} from '../lib/installments'
import { round2 } from '../lib/sale-pos/calculate'

/** Lo que se pacta en el modal: adelanto y cuotas. */
export type CreditTerms = {
  advance: number
  /** Método de pago del adelanto. */
  paymentMethod: string | null
  installments: Installment[]
}

type OpenParams = CreditTerms & {
  /** Lo que se paga entre el adelanto y las cuotas. */
  total: number
  issueDate: string
  currency: string
  /** false = al editar (los pagos van en su sección) o sin permiso para cobrar. */
  canAdvance: boolean
}

type State = OpenParams & {
  isOpen: boolean
  /** true después de intentar guardar: recién ahí se muestra el error. */
  showError: boolean
}

type Action = {
  abrir: (params: OpenParams) => void
  cancelar: () => void
  setAdvance: (advance: number) => void
  setPaymentMethod: (method: string) => void
  setInstallments: (installments: Installment[]) => void
  /** Devuelve lo pactado y cierra el modal, o null si falta corregir algo. */
  guardar: () => CreditTerms | null
}

const initialState: State = {
  isOpen: false,
  showError: false,
  total: 0,
  issueDate: '',
  currency: 'PEN',
  canAdvance: false,
  advance: 0,
  paymentMethod: null,
  installments: [],
}

/** Saldo: lo que se reparte en cuotas. */
export const getCreditBalance = ({ total, advance }: Pick<State, 'total' | 'advance'>): number =>
  Math.max(round2(total - advance), 0)

/** Primer problema de lo pactado, o null si se puede guardar. */
export function getCreditError(state: State): string | null {
  if (round2(state.advance) >= round2(state.total)) {
    return 'El adelanto debe ser menor que el total. Si paga todo ahora, elige Contado.'
  }
  if (state.advance > 0 && !state.paymentMethod) return 'Elige el método de pago del adelanto.'
  return validateInstallments({
    installments: state.installments,
    total: getCreditBalance(state),
    issueDate: state.issueDate,
    currency: state.currency,
    exact: true,
  })
}

/**
 * Lógica del modal de cuotas. Trabaja con una COPIA de los datos: la venta (useSalePosStore) recién
 * cambia cuando se guarda, por eso cancelar no modifica nada.
 */
export const useInstallmentsModalStore = create<State & Action>((set, get) => ({
  ...initialState,

  abrir: (params) =>
    set({
      ...params,
      isOpen: true,
      showError: false,
      // La primera vez se empieza con una cuota por todo el saldo.
      installments:
        params.installments.length > 0
          ? params.installments
          : addInstallment([], getCreditBalance(params), params.issueDate),
    }),

  cancelar: () => set({ isOpen: false }),

  setAdvance: (advance) => {
    const { installments } = get()
    const previousBalance = getCreditBalance(get())
    set({ advance })
    // Las cuotas iguales se vuelven a repartir. Las puestas a mano no se tocan.
    if (installments.length > 0 && isEqualSplit(installments, previousBalance)) {
      set({ installments: splitEqually(installments, getCreditBalance(get())) })
    }
  },

  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setInstallments: (installments) => set({ installments }),

  guardar: () => {
    const state = get()
    if (getCreditError(state) !== null) {
      set({ showError: true })
      return null
    }
    set({ isOpen: false })
    const { advance, paymentMethod, installments } = state
    return { advance, paymentMethod, installments }
  },
}))
