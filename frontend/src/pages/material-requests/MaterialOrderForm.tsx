import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { materialRequestService } from '@/services/material-request.service'
import { NepaliDatePicker } from '@/components/nepali-date/NepaliDatePicker'
import { t } from '@/i18n'
import { useAuth } from '@/stores/auth'
import { Plus, Trash2, Save, Send, Printer, FileDown, Copy, ArrowLeft } from 'lucide-react'
import type { Department, MaterialRequestItem } from '@/types'
import api from '@/lib/api'
import type { ApiResponse } from '@/types'

const itemSchema = z.object({
  item_description: z.string().min(1, 'Required'),
  estimated_cost: z.number().min(0, 'Min 0'),
  approved_amount: z.number().min(0, 'Min 0').optional(),
  remarks: z.string().optional(),
})

const signatureSchema = z.object({
  name: z.string().optional(),
  date: z.string().optional(),
  signature: z.string().optional(),
})

const formSchema = z.object({
  date_bs: z.string().min(1, 'Required'),
  department_id: z.number().min(1, 'Required'),
  remarks: z.string().optional(),
  items: z.array(itemSchema).min(1, 'At least one item required'),
  requester_signature: signatureSchema.optional(),
  supervisor_signature: signatureSchema.optional(),
  approver_signature: signatureSchema.optional(),
})

type FormData = z.infer<typeof formSchema>

export function MaterialOrderForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [isSubmitted, setIsSubmitted] = useState(false)
  const isDepHead = user?.role === 'dephead'

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Department[]>>('/departments')
      return res.data.data
    },
  })

  const { data: formData } = useQuery({
    queryKey: ['material-request', id],
    queryFn: () => materialRequestService.getById(Number(id)),
    enabled: isEdit,
  })

  const { register, control, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date_bs: '',
      department_id: 0,
      remarks: '',
      items: [{ item_description: '', estimated_cost: 0, approved_amount: 0, remarks: '' }],
      requester_signature: { name: '', date: '', signature: '' },
      supervisor_signature: { name: '', date: '', signature: '' },
      approver_signature: { name: '', date: '', signature: '' },
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  // Keep the printed form visually full by rendering a fixed number of rows.
  // Editable rows come from `fields`; remaining rows are rendered as empty placeholders.
  const TOTAL_ROWS = 20
  const totalRowsArray = Array.from({ length: TOTAL_ROWS }, (_, i) => i)

  useEffect(() => {
    if (formData) {
      reset({
        date_bs: formData.date_bs,
        department_id: formData.department_id,
        remarks: formData.remarks || '',
        items: formData.items.map((i: MaterialRequestItem) => ({
          item_description: i.item_name,
          estimated_cost: i.quantity || 0,
          approved_amount: i.quantity || 0,
          remarks: i.remarks || '',
        })),
      })
      setIsSubmitted(formData.status !== 'draft')
    }
  }, [formData, reset])

  const mutation = useMutation({
    mutationFn: (data: FormData & { status?: string }) =>
      isEdit
        ? materialRequestService.update(Number(id), data)
        : materialRequestService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-requests'] })
      navigate('/material-requests')
    },
  })

  const submitMutation = useMutation({
    mutationFn: (data: FormData) =>
      isEdit
        ? materialRequestService.update(Number(id), { ...data, status: 'submitted' })
        : materialRequestService.create({ ...data, status: 'submitted' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-requests'] })
      navigate('/material-requests')
    },
  })

  const onSubmit = (data: FormData) => mutation.mutate(data)
  const onSubmitSubmit = (data: FormData) => submitMutation.mutate(data)

  const handleDateChange = (v: string) => setValue('date_bs', v)

  if (isEdit && !formData) {
    return <div className="flex h-64 items-center justify-center text-muted">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-6 print:space-y-2">
      <div className="flex items-center gap-4 print:hidden">
        <button onClick={() => navigate('/material-requests')} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="page-title">{isEdit ? t('materialRequest.edit') : t('materialRequest.create')}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 print:space-y-2">
        {/* Header Section */}
        <div className="border border-gray-400 p-6 print:p-3 print:border-gray-400">
          <div className="text-center mb-6 print:mb-2">
            <h2 className="text-xl font-bold text-gray-800 print:text-base">मनमोहन स्मृति पोलिटेक्निक</h2>
            <p className="text-sm text-gray-700">हरिपुर, मोरङ</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-4 print:text-lg print:mt-2">मगत आदेश</h3>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6 print:grid-cols-2 print:gap-3 print:mb-3 text-sm">
            <div>
              <label className="font-semibold text-gray-700">श्री ....................................................................</label>
              <p className="text-xs text-gray-600 mt-1">महोदय,</p>
            </div>
            <div className="text-right">
              <label className="font-semibold text-gray-700">आ.व. ............................</label>
              <br />
              <label className="font-semibold text-gray-700 text-xs">मि.स. नं.</label>
            </div>
          </div>

          {/* Date and Description */}
          <div className="space-y-3 print:space-y-2 text-sm">
            <div>
              <label className="font-semibold text-gray-700">
                यब ....................... मिति ....................... को मगत आदेश क्र. ....................... को मगत गरेको हु। तपाइँले निम्न मगत पेश गरेको छ।
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4 print:grid-cols-2 print:gap-2">
              <div>
                <label className="form-label font-semibold print:text-xs">मिति</label>
                <NepaliDatePicker
                  value={watch('date_bs')}
                  onChange={handleDateChange}
                  error={errors.date_bs?.message}
                />
                {errors.date_bs && <p className="form-error text-xs">{errors.date_bs.message}</p>}
              </div>

              <div>
                <label className="form-label font-semibold print:text-xs">विभाग</label>
                <select {...register('department_id', { valueAsNumber: true })} className="form-input print:text-xs">
                  <option value="">Select Department</option>
                  {departments?.map((d: Department) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {errors.department_id && <p className="form-error text-xs">{errors.department_id.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Items Table - Exact Nepali Form Structure */}
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full border-collapse border border-gray-400 text-xs print:text-xs">
            <thead>
              <tr className="bg-gray-100 border border-gray-400">
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">क्र.स.</th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">मगत विवरण</th>
                <th colSpan={2} className="border border-gray-400 px-2 py-2 text-center font-bold">
                  मगत नरिचको
                </th>
                <th className="border border-gray-400 px-2 py-2 text-center font-bold">स्वीकृत रचना</th>
              </tr>
              <tr className="bg-gray-100 border border-gray-400">
                <th className="border border-gray-400 px-2 py-1 text-center font-bold text-xs">१</th>
                <th className="border border-gray-400 px-2 py-1 text-center font-bold text-xs">२</th>
                <th colSpan={2} className="border border-gray-400 px-2 py-1 text-center font-bold text-xs">३</th>
                <th className="border border-gray-400 px-2 py-1 text-center font-bold text-xs">४</th>
              </tr>
            </thead>
            <tbody>
              {totalRowsArray.map((_, idx) => {
                const field = fields[idx]
                const isExisting = !!field
                return (
                  <tr key={isExisting ? field.id : `empty-${idx}`} className="border border-gray-400 hover:bg-gray-50">
                    <td className="border border-gray-400 px-2 py-2 text-center">{idx + 1}</td>
                    <td className="border border-gray-400 px-2 py-2">
                      {isExisting ? (
                        <input
                          {...register(`items.${idx}.item_description`)}
                          className="w-full text-xs border-0 p-0 focus:outline-none"
                          placeholder="मगत विवरण"
                        />
                      ) : (
                        <div className="h-6">&nbsp;</div>
                      )}
                    </td>
                    <td colSpan={2} className="border border-gray-400 px-2 py-2 text-center">
                      {isExisting ? (
                        <input
                          type="number"
                          {...register(`items.${idx}.estimated_cost`, { valueAsNumber: true })}
                          className="w-full text-xs border-0 p-0 text-center focus:outline-none"
                          placeholder="अनुमानित लागत"
                        />
                      ) : (
                        <div className="h-6">&nbsp;</div>
                      )}
                    </td>
                    <td className="border border-gray-400 px-2 py-2 text-center">
                      {isExisting ? (
                        <>
                          <input
                            type="number"
                            {...register(`items.${idx}.approved_amount`, { valueAsNumber: true })}
                            disabled={!isDepHead}
                            className="w-full text-xs border-0 p-0 text-center focus:outline-none disabled:bg-gray-100"
                            placeholder="स्वीकृत"
                          />
                          {fields.length > 1 && idx < fields.length && (
                            <button
                              type="button"
                              onClick={() => remove(idx)}
                              className="text-red-500 hover:text-red-700 print:hidden mt-1 text-xs block w-full"
                            >
                              <Trash2 className="h-3 w-3 mx-auto" />
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="h-6">&nbsp;</div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() => append({ item_description: '', estimated_cost: 0, approved_amount: 0, remarks: '' })}
          className="btn-secondary gap-2 text-sm print:hidden"
        >
          <Plus className="h-4 w-4" />
          पंक्ति थप्नुहोस्
        </button>

        {/* Signature Sections */}
        <div className="grid grid-cols-3 gap-4 mt-8 print:mt-4 print:gap-2">
          {/* Requester Signature */}
          <div className="border border-gray-300 p-4 print:p-2">
            <p className="text-xs font-semibold mb-2 print:mb-1">भाग गरेको इस्तेहार:</p>
            <div className="space-y-2 print:space-y-1 text-xs">
              <div>
                <label className="text-xs">नाम</label>
                <input {...register('requester_signature.name')} className="form-input text-xs" placeholder="नाम" />
              </div>
              <div>
                <label className="text-xs">मिति</label>
                <input {...register('requester_signature.date')} className="form-input text-xs" placeholder="मिति" />
              </div>
              <div className="h-16 border-t-2 border-gray-400 mt-3"></div>
              <p className="text-xs text-center">प्रमाण</p>
            </div>
          </div>

          {/* Supervisor Signature */}
          <div className="border border-gray-300 p-4 print:p-2">
            <p className="text-xs font-semibold mb-2 print:mb-1">विशेषज्ञको इस्तेहार:</p>
            <div className="space-y-2 print:space-y-1 text-xs">
              <div>
                <label className="text-xs">नाम</label>
                <input {...register('supervisor_signature.name')} className="form-input text-xs" placeholder="नाम" />
              </div>
              <div>
                <label className="text-xs">मिति</label>
                <input {...register('supervisor_signature.date')} className="form-input text-xs" placeholder="मिति" />
              </div>
              <div className="h-16 border-t-2 border-gray-400 mt-3"></div>
              <p className="text-xs text-center">प्रमाण</p>
            </div>
          </div>

          {/* Approver Signature */}
          <div className="border border-gray-300 p-4 print:p-2">
            <p className="text-xs font-semibold mb-2 print:mb-1">सदर गर्ने:</p>
            <div className="space-y-2 print:space-y-1 text-xs">
              <div className="h-16 border-t-2 border-gray-400 mt-6"></div>
              <p className="text-xs text-center">प्रमाण</p>
            </div>
          </div>
        </div>

        {/* Remarks Section */}
        <div className="border border-gray-300 p-4 print:p-2">
          <label className="font-semibold text-xs mb-2 block">अन्य विशेष टिप्पणी:</label>
          <textarea {...register('remarks')} rows={2} className="form-input text-xs" placeholder="टिप्पणी" />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2 print:hidden">
          <button type="button" onClick={() => navigate('/material-requests')} className="btn-secondary text-sm">
            रद्द गर्नुहोस्
          </button>
          <div className="flex gap-2">
            {!isSubmitted && (
              <>
                <button type="submit" className="btn-secondary gap-2 text-sm">
                  <Save className="h-4 w-4" />
                  ड्राफ्ट बचाउनुहोस्
                </button>
                <button
                  type="button"
                  onClick={handleSubmit(onSubmitSubmit)}
                  className="btn-primary gap-2 text-sm"
                >
                  <Send className="h-4 w-4" />
                  पेश गर्नुहोस्
                </button>
              </>
            )}
            {isEdit && (
              <>
                <button type="button" className="btn-secondary gap-2 text-sm">
                  <Printer className="h-4 w-4" />
                  प्रिन्ट
                </button>
                <button type="button" onClick={() => materialRequestService.downloadPdf(Number(id))} className="btn-secondary gap-2 text-sm">
                  <FileDown className="h-4 w-4" />
                  डाउनलोड गर्नुहोस्
                </button>
                <button type="button" onClick={() => materialRequestService.duplicate(Number(id))} className="btn-secondary gap-2 text-sm">
                  <Copy className="h-4 w-4" />
                  नकल बनाउनुहोस्
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
