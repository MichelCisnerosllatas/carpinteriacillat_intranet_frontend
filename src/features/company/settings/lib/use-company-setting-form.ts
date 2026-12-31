// src/features/company/settings/lib/use-company-setting-form.ts
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { swalConfirm, swalSuccess } from '@/shared/lib/swal'
import { toastError, toastWarning } from '@/shared/lib/toast'
import { storageFilesService } from '@/features/storage-files/services/storage-files.service'

import { useCompanySettingStore } from '../stores/useCompanySettingStore'

import {
  COMPANY_SETTING_DEFAULT_VALUES,
  companySettingFormSchema,
  type CompanySettingFormValues,
} from './company-setting-form.schema'

import type { LogoFieldHandle } from '@/shared/lib/logo-field.types'

/** Un campo vacío se envía como null, para que el backend lo borre. */
const orNull = (text: string | undefined) => text?.trim() || null

export function useCompanySettingForm() {
  const { data, isLoading, message, update} = useCompanySettingStore()
  const logoFieldRef = useRef<LogoFieldHandle>(null)
  // Qué se está haciendo mientras se guarda (texto junto al botón). null = nada en curso.
  const [savingStep, setSavingStep] = useState<string | null>(null)

  const form = useForm<CompanySettingFormValues>({
    resolver: zodResolver(companySettingFormSchema),
    defaultValues: COMPANY_SETTING_DEFAULT_VALUES,
  })

  useEffect(() => {
    if (!data) return

    form.reset({
      business_name: data.businessName,
      trade_name: data.tradeName ?? '',
      tax_id: data.taxId ?? '',
      tax_address: data.taxAddress ?? '',
      logo: data.logo ?? undefined,
      status: data.statusValue,
      ubigeo: data.ubigeo ?? '',
      department: data.department ?? '',
      province: data.province ?? '',
      district: data.district ?? '',
      urbanization: data.urbanization ?? '',
      billing_phone: data.billingPhone ?? '',
      billing_email: data.billingEmail ?? '',
      website: data.website ?? '',
      document_lookup_url: data.documentLookupUrl ?? '',
      sync_billing: true,
    })
    // updatedAt y no `data`: al pulsar "Reintentar" solo cambia el estado de facturación, y no se
    // debe borrar lo que se esté escribiendo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.updatedAt, form])

  const onSubmit = async (values: CompanySettingFormValues): Promise<void> => {
    const confirmed = await swalConfirm({
      title: '¿Guardar cambios?',
      text: values.sync_billing
        ? 'También se actualizarán en facturación: los comprobantes que emitas desde ahora saldrán con estos datos.'
        : 'Solo se guardarán en este sistema: los comprobantes seguirán saliendo con los datos anteriores.',
      confirmText: 'Sí, guardar',
      cancelText: 'Cancelar',
    })

    if (!confirmed) return

    try {
      await save(values)
    } finally {
      setSavingStep(null)
    }
  }

  const save = async (values: CompanySettingFormValues): Promise<void> => {
    let logo = values.logo || null

    const pendingFile = logoFieldRef.current?.getPendingFile()
    const logoWasRemoved = logoFieldRef.current?.wasRemoved() ?? false

    if (pendingFile) {
      setSavingStep('Subiendo el logo…')
      const formData = new FormData()
      formData.append('file', pendingFile)
      formData.append('folder', "sistema")
      // Nombre único: el backend responde 409 si ya existe un archivo con el mismo nombre en la carpeta.
      formData.append('name', `company-logo-${Date.now()}`)

      try {
        const uploadResponse = await storageFilesService.upload(formData)
        if (!uploadResponse.success) {
          toastError('Error', 'No se pudo subir el logo de la empresa.')
          return
        }
        logo = uploadResponse.data.path
      } catch (error: any) {
        toastError('Error', error?.response?.data?.message ?? 'No se pudo subir el logo de la empresa.')
        return
      }
    } else if (logoWasRemoved) {
      logo = null
    }

    setSavingStep(values.sync_billing ? 'Guardando y actualizando facturación…' : 'Guardando los datos…')

    const payload = {
      business_name: values.business_name.trim(),
      trade_name: orNull(values.trade_name),
      tax_id: orNull(values.tax_id),
      tax_address: orNull(values.tax_address),
      logo,
      status: values.status,
      ubigeo: orNull(values.ubigeo),
      department: orNull(values.department),
      province: orNull(values.province),
      district: orNull(values.district),
      urbanization: orNull(values.urbanization),
      billing_phone: orNull(values.billing_phone),
      billing_email: orNull(values.billing_email),
      website: orNull(values.website),
      document_lookup_url: orNull(values.document_lookup_url),
      sync_billing: values.sync_billing,
    }

    const success = await update(payload)
    if (!success) {
      const errorMessage = useCompanySettingStore.getState().message ?? 'No se pudo guardar la configuración.'
      toastError('Error', errorMessage)
      return
    }

    setSavingStep(null)
    // El logo elegido ya está subido: deja de ser un archivo pendiente.
    logoFieldRef.current?.clearPending()

    // Lo de este sistema ya se guardó. Si facturación falló, el motivo queda en la pantalla con un
    // botón para reintentar (ver BillingSyncStatus).
    if (values.sync_billing && useCompanySettingStore.getState().data?.billingSync.status === 'error') {
      toastWarning('Guardado, pero no se actualizó en facturación', 'Revisa el motivo en «Datos para comprobantes».')
      return
    }

    await swalSuccess(
      'Actualizado',
      values.sync_billing
        ? 'Los datos se guardaron aquí y en facturación.'
        : 'Los datos se guardaron solo en este sistema.'
    )
  }

  return {
    form,
    logoFieldRef,
    message,
    isSubmitting: isLoading || savingStep !== null,
    savingStep,
    onSubmit,
  }
}