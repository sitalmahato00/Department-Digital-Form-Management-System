import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { repairOrderService } from '@/services/repair-order.service'
import { t } from '@/i18n'
import { useAuth } from '@/stores/auth'
import { Save, Send, Printer, FileDown, ArrowLeft, Plus } from 'lucide-react'
import { NepaliDatePicker } from '@/components/nepali-date/NepaliDatePicker'
import { RepairOrderPrintForm } from '@/components/forms/RepairOrderPrintForm'
import type { Department } from '@/types'
import api from '@/lib/api'
import type { ApiResponse } from '@/types'

const itemSchema = z.object({
  problem_description: z.string().min(1, 'Required'),
  estimated_cost: z.number().optional(),
  approved_cost: z.number().optional(),
})

const formSchema = z.object({
  date_bs: z.string().min(1, 'Required'),
  department_id: z.number().min(1, 'Required'),
  equipment_name: z.string().min(1, 'Required'),
  shree: z.string().optional(),
  presenter_name: z.string().optional(),
  recommender_name: z.string().optional(),
  approver_name: z.string().optional(),
  remarks: z.string().optional(),
  items: z.array(itemSchema).min(1, 'At least one item required'),
})

type FormData = z.infer<typeof formSchema>

export function RepairOrderForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [error, setError] = useState('')

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Department[]>>('/departments')
      return res.data.data
    },
  })

  const { data: formData } = useQuery({
    queryKey: ['repair-order', id],
    queryFn: () => repairOrderService.getById(Number(id)),
    enabled: isEdit,
  })

  const { register, handleSubmit, setValue, watch, control, formState: { errors }, reset, clearErrors } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date_bs: '',
      department_id: 0,
      equipment_name: '',
      shree: '',
      presenter_name: '',
      recommender_name: '',
      approver_name: '',
      remarks: '',
      items: [{ problem_description: '', estimated_cost: undefined, approved_cost: undefined }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const formValues = watch()

  useEffect(() => {
    if (formData) {
      const items = (formData as any).items?.length > 0
        ? (formData as any).items.map((it: any) => ({
            problem_description: it.problem_description,
            estimated_cost: it.estimated_cost ?? undefined,
            approved_cost: it.approved_cost ?? undefined,
          }))
        : [{ problem_description: formData.problem_description, estimated_cost: formData.estimated_cost ?? undefined, approved_cost: (formData as any).approved_cost ?? undefined }]
      reset({
        date_bs: formData.date_bs,
        department_id: formData.department_id,
        equipment_name: formData.equipment_name,
        shree: (formData as any).shree || '',
        presenter_name: (formData as any).presenter_name || '',
        recommender_name: (formData as any).recommender_name || '',
        approver_name: (formData as any).approver_name || '',
        remarks: formData.remarks || '',
        items,
      })
    }
  }, [formData, reset])

  const mutation = useMutation({
    mutationFn: (data: FormData & { status?: string }) =>
      isEdit
        ? repairOrderService.update(Number(id), data)
        : repairOrderService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repair-orders'] })
      navigate('/repair-orders')
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || 'Failed to save')
    },
  })

  const submitMutation = useMutation({
    mutationFn: (data: FormData) =>
      repairOrderService.create({ ...data, status: 'submitted' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repair-orders'] })
      navigate('/repair-orders')
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || 'Failed to submit')
    },
  })

  const onSaveDraft = (data: FormData) => mutation.mutate(data)
  const onSubmitSubmit = (data: FormData) => submitMutation.mutate(data)

  const handleChange = useCallback((field: string, value: any) => {
    if (field.startsWith('items.')) {
      const parsed = field.endsWith('estimated_cost') || field.endsWith('approved_cost')
        ? (() => { const n = Number(value); return (value === '' || value === undefined || value === null || Number.isNaN(n)) ? undefined : n })()
        : value
      setValue(field as any, parsed)
      clearErrors(field as any)
    } else if (field === 'date_bs') setValue('date_bs', value, { shouldValidate: true })
    else if (field === 'department_id') { setValue('department_id', value); clearErrors('department_id') }
    else if (field === 'equipment_name') { setValue('equipment_name', value); clearErrors('equipment_name') }
    else if (field === 'shree') setValue('shree', value)
    else if (field === 'presenter_name') setValue('presenter_name', value)
    else if (field === 'recommender_name') setValue('recommender_name', value)
    else if (field === 'approver_name') setValue('approver_name', value)
    else if (field === 'remarks') setValue('remarks', value)
  }, [setValue, clearErrors])

  const handleAppendItem = useCallback(() => {
    append({ problem_description: '', estimated_cost: undefined, approved_cost: undefined })
  }, [append])

  const handleRemoveItem = useCallback((index: number) => {
    if (fields.length > 1) remove(index)
  }, [fields.length, remove])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/repair-orders')} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="page-title">{isEdit ? t('repairOrder.edit') : t('repairOrder.create')}</h1>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      <form onSubmit={handleSubmit(onSaveDraft)} className="space-y-6" noValidate>
        <div className="card print:hidden">
          <div className="card-body">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NepaliDatePicker
                value={watch('date_bs')}
                onChange={v => setValue('date_bs', v, { shouldValidate: true })}
                label={t('repairOrder.date')}
                error={errors.date_bs?.message}
              />
              <div>
                <label className="form-label">{t('repairOrder.department')}</label>
                <select
                  {...register('department_id', { valueAsNumber: true })}
                  className="form-input"
                >
                  <option value={0}>— {t('common.search')} —</option>
                  {departments?.map((d: Department) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {errors.department_id && <p className="form-error">{errors.department_id.message}</p>}
              </div>
            </div>
          </div>
        </div>

        <RepairOrderPrintForm
          form={{
            ...formValues,
            user: { name: user?.name },
            approvals: [],
          } as any}
          departments={departments}
          onChange={handleChange}
          onAppendItem={handleAppendItem}
          onRemoveItem={handleRemoveItem}
          itemsCount={fields.length}
        />

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/repair-orders')} className="btn-secondary">
            {t('common.cancel')}
          </button>
          <div className="flex gap-2">
            <button type="submit" className="btn-secondary gap-2">
              <Save className="h-4 w-4" />
              {t('repairOrder.save')}
            </button>
            <button
              type="button"
              onClick={handleSubmit(onSubmitSubmit)}
              className="btn-primary gap-2"
            >
              <Send className="h-4 w-4" />
              {t('repairOrder.submit')}
            </button>
            {isEdit && (
              <>
                <button type="button" className="btn-secondary gap-2">
                  <Printer className="h-4 w-4" />
                  {t('repairOrder.print')}
                </button>
                <button type="button" onClick={() => repairOrderService.downloadPdf(Number(id))} className="btn-secondary gap-2">
                  <FileDown className="h-4 w-4" />
                  {t('repairOrder.downloadPdf')}
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
