import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { repairOrderService } from '@/services/repair-order.service'
import { NepaliDatePicker } from '@/components/nepali-date/NepaliDatePicker'
import { t } from '@/i18n'
import { useAuth } from '@/stores/auth'
import { Save, Send, Printer, FileDown, ArrowLeft } from 'lucide-react'
import { RepairOrderPrintForm } from '@/components/forms/RepairOrderPrintForm'
import type { Department } from '@/types'
import api from '@/lib/api'
import type { ApiResponse } from '@/types'

const formSchema = z.object({
  date_bs: z.string().min(1, 'Required'),
  department_id: z.number().min(1, 'Required'),
  equipment_name: z.string().min(1, 'Required'),
  problem_description: z.string().min(1, 'Required'),
  estimated_cost: z.number().optional(),
  presenter_name: z.string().optional(),
  recommender_name: z.string().optional(),
  approver_name: z.string().optional(),
  remarks: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

export function RepairOrderForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()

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

  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date_bs: '',
      department_id: 0,
      equipment_name: '',
      problem_description: '',
      estimated_cost: undefined,
      presenter_name: '',
      recommender_name: '',
      approver_name: '',
      remarks: '',
    },
  })

  useEffect(() => {
    if (formData) {
      reset({
        date_bs: formData.date_bs,
        department_id: formData.department_id,
        equipment_name: formData.equipment_name,
        problem_description: formData.problem_description,
        estimated_cost: formData.estimated_cost,
        presenter_name: (formData as any).presenter_name || '',
        recommender_name: (formData as any).recommender_name || '',
        approver_name: (formData as any).approver_name || '',
        remarks: formData.remarks || '',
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
  })

  const submitMutation = useMutation({
    mutationFn: (data: FormData) =>
      repairOrderService.create({ ...data, status: 'submitted' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repair-orders'] })
      navigate('/repair-orders')
    },
  })

  const onSubmit = (data: FormData) => mutation.mutate(data)
  const onSubmitSubmit = (data: FormData) => submitMutation.mutate(data)
  const handleDateChange = (v: string) => setValue('date_bs', v)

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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Use the print-style full-page form as the editor. Bind via onChange to react-hook-form. */}
        <RepairOrderPrintForm
          form={{
            date_bs: watch('date_bs'),
            department_id: watch('department_id'),
            equipment_name: watch('equipment_name'),
            problem_description: watch('problem_description'),
            estimated_cost: watch('estimated_cost'),
            remarks: watch('remarks'),
            user: { name: user?.name },
            approvals: [],
          } as any}
          departments={departments}
          onChange={(field, value) => {
            // map fields to react-hook-form values
            if (field === 'date_bs') setValue('date_bs', value)
            else if (field === 'department_id') setValue('department_id', value)
            if (field === 'equipment_name') setValue('equipment_name', value)
            else if (field === 'problem_description') setValue('problem_description', value)
            else if (field === 'estimated_cost') setValue('estimated_cost', value)
            else if (field === 'approved_cost') setValue('remarks', value)
            else if (field === 'presenter_name') setValue('presenter_name', value)
            else if (field === 'recommender_name') setValue('recommender_name', value)
            else if (field === 'approver_name') setValue('approver_name', value)
            else setValue(field as any, value)
          }}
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
