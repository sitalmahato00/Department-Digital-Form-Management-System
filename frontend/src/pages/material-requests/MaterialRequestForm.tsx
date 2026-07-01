/**
 * MaterialRequestForm
 * Create / Edit form — exact भाग फारम paper layout.
 * All fields blank and manually fillable. No auto-fill from profile.
 */
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { materialRequestService } from '@/services/material-request.service'
import { NepaliDatePicker } from '@/components/nepali-date/NepaliDatePicker'
import { t } from '@/i18n'
import { Plus, Trash2, Save, Send, ArrowLeft } from 'lucide-react'
import type { Department } from '@/types'
import api from '@/lib/api'
import type { ApiResponse } from '@/types'

const itemSchema = z.object({
  category:           z.string().optional(),
  item_name:          z.string().min(1, 'Required'),
  specification:      z.string().optional(),
  unit:               z.string().optional(),
  quantity:           z.number().min(1, 'Min 1'),
  remarks:            z.string().optional(),
})

const formSchema = z.object({
  shree:         z.string().optional(),
  form_no:       z.string().optional(),
  bhag_no:       z.string().optional(),
  date_bs:       z.string().min(1, 'Required'),
  fiscal_year:   z.string().optional(),
  jensi:         z.string().optional(),
  khata_pana_no: z.string().optional(),
  department_id: z.number().min(1, 'Required'),
  items:         z.array(itemSchema).min(1, 'At least one item required'),
  bhag_naam:     z.string().optional(),
  bhag_miti:     z.string().optional(),
  bhag_prayojan: z.string().optional(),
  sif_naam:      z.string().optional(),
  sif_miti:      z.string().optional(),
  aadesh_miti:   z.string().optional(),
  mal_miti:      z.string().optional(),
  jilli_miti:    z.string().optional(),
  cb_k:          z.boolean().optional(),
  cb_kh:         z.boolean().optional(),
})

type FormData = z.infer<typeof formSchema>

const TABLE_HEIGHT_PT = 420  // table body height — fills A4 page

export function MaterialRequestForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [error, setError] = useState('')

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
      shree: '', date_bs: '', fiscal_year: '', form_no: '', bhag_no: '',
      jensi: '', khata_pana_no: '',
      department_id: 0,
      items: [{ category: '', item_name: '', specification: '', unit: '', quantity: 1, remarks: '' }],
      bhag_naam: '', bhag_miti: '', bhag_prayojan: '',
      sif_naam: '', sif_miti: '',
      aadesh_miti: '', mal_miti: '', jilli_miti: '',
      cb_k: false, cb_kh: false,
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })

  useEffect(() => {
    if (formData) {
      reset({
        date_bs: formData.date_bs,
        department_id: formData.department_id,
        shree: (formData as any).shree || '',
        form_no: (formData as any).form_no || '',
        bhag_no: (formData as any).bhag_no || '',
        fiscal_year: (formData as any).fiscal_year || '',
        jensi: (formData as any).jensi || '',
        khata_pana_no: (formData as any).khata_pana_no || '',
        bhag_naam: (formData as any).bhag_naam || '',
        bhag_miti: (formData as any).bhag_miti || '',
        bhag_prayojan: (formData as any).bhag_prayojan || '',
        sif_naam: (formData as any).sif_naam || '',
        sif_miti: (formData as any).sif_miti || '',
        aadesh_miti: (formData as any).aadesh_miti || '',
        mal_miti: (formData as any).mal_miti || '',
        jilli_miti: (formData as any).jilli_miti || '',
        cb_k: (formData as any).cb_k ?? false,
        cb_kh: (formData as any).cb_kh ?? false,
        items: formData.items.map((i: any) => ({
          category: i.category || '',
          item_name: i.item_name,
          specification: i.specification || '',
          unit: i.unit || '',
          quantity: i.quantity,
          remarks: i.remarks || '',
        })),
      })
    }
  }, [formData, reset])

  const mutation = useMutation({
    mutationFn: (data: FormData & { status?: string }) =>
      isEdit
        ? materialRequestService.update(Number(id), { ...data, items: data.items.map(i => ({ ...i, unit: i.unit ?? '' })) })
        : materialRequestService.create({ ...data, items: data.items.map(i => ({ ...i, unit: i.unit ?? '' })) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-requests'] })
      navigate('/material-requests')
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || 'Failed to save')
    },
  })

  const submitMutation = useMutation({
    mutationFn: (data: FormData) =>
      materialRequestService.create({ ...data, status: 'submitted', items: data.items.map(i => ({ ...i, unit: i.unit ?? '' })) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-requests'] })
      navigate('/material-requests')
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || 'Failed to submit')
    },
  })

  const onSave   = (data: FormData) => mutation.mutate(data)
  const onSubmit = (data: FormData) => submitMutation.mutate(data)

  if (isEdit && !formData) {
    return <div className="flex h-64 items-center justify-center">{t('common.loading')}</div>
  }

  return (
    <div>
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 mb-4">{error}</div>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between mb-4 print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/material-requests')} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="page-title">{isEdit ? t('materialRequest.edit') : t('materialRequest.create')}</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate('/material-requests')} className="btn-secondary text-sm">
            रद्द गर्नुहोस्
          </button>
          <button type="button" onClick={handleSubmit(onSave)} disabled={mutation.isPending} className="btn-secondary gap-2 text-sm">
            <Save className="h-4 w-4" />
            ड्राफ्ट बचाउनुहोस्
          </button>
          <button type="button" onClick={handleSubmit(onSubmit)} disabled={submitMutation.isPending} className="btn-primary gap-2 text-sm">
            <Send className="h-4 w-4" />
            पेश गर्नुहोस्
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSave)}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Mukta:wght@400;600;700&display=swap');
        .mrf-edit * { box-sizing: border-box; }
        .mrf-edit {
          font-family: 'Noto Sans Devanagari','Mukta',Arial,sans-serif;
          font-size: 10.5pt; color: #000; background: #fff;
          width: 210mm; min-height: 297mm;
          margin: 0 auto; padding: 10mm 14mm 10mm 16mm;
          position: relative; border: 1px solid #bbb;
          box-shadow: 0 2px 10px rgba(0,0,0,.12);
        }
        .mrf-edit .mrf-formno { position:absolute; top:10mm; right:14mm; font-size:8pt; text-align:right; }
        .mrf-edit .mrf-header { text-align:center; padding:0 28mm; }
        .mrf-edit .mrf-college-name { font-size:21pt; font-weight:800; margin:0; line-height:1.15; }
        .mrf-edit .mrf-form-title  { font-size:16pt; font-weight:700; margin:2pt 0 0; }
        .mrf-edit .mrf-meta { display:flex; align-items:flex-end; margin:5pt 0 4pt; }
        .mrf-edit .mrf-shree-wrap { display:flex; align-items:flex-end; flex:1; }
        .mrf-edit .mrf-shree-label { white-space:nowrap; padding-right:3pt; padding-bottom:2pt; }
        .mrf-edit .mrf-fi { background:transparent; border:none; border-bottom:1px solid #000; outline:none; font-family:inherit; font-size:inherit; color:#000; padding:0 2pt; }
        .mrf-edit .mrf-fi:focus { border-bottom:1.5px solid #A00000; }
        .mrf-edit .mrf-shree-fi { flex:1; min-width:40mm; }
        .mrf-edit .mrf-av-block { flex:0 0 auto; padding-left:8pt; font-size:10.5pt; line-height:1.75; }
        .mrf-edit .mrf-av-row { display:flex; align-items:flex-end; justify-content:flex-end; white-space:nowrap; gap:3pt; }
        .mrf-edit .mrf-av-fi { min-width:32mm; }
        .mrf-edit .mrf-dept-row { display:flex; align-items:center; margin:4pt 0 5pt; font-size:10.5pt; gap:4pt; }
        .mrf-edit .mrf-dept-select { flex:1; background:transparent; border:none; border-bottom:1px solid #000; outline:none; font-family:inherit; font-size:inherit; color:#000; padding:0 2pt; cursor:pointer; }
        .mrf-edit .mrf-dept-select:focus { border-bottom:1.5px solid #A00000; }
        .mrf-edit table { width:100%; border-collapse:collapse; font-size:10pt; table-layout:fixed; border-bottom:1px solid #000; }
        .mrf-edit table th, .mrf-edit table td { border:1px solid #000; padding:1.5pt 3pt; vertical-align:middle; }
        .mrf-edit table thead th { text-align:center; font-weight:700; font-size:10pt; background:#fff; line-height:1.3; }
        .mrf-edit table tbody tr td { height:26pt; }
        .mrf-edit .mrf-numrow th { font-size:9pt; font-weight:700; padding:1pt 3pt; }
        .mrf-edit .mc1 { width:5%;  text-align:center; }
        .mrf-edit .mc2 { width:11%; text-align:center; }
        .mrf-edit .mc3 { width:26%; }
        .mrf-edit .mc4 { width:21%; }
        .mrf-edit .mc5 { width:8%;  text-align:center; }
        .mrf-edit .mc6 { width:9%;  text-align:center; }
        .mrf-edit .mc7 { width:9%;  text-align:center; }
        .mrf-edit .mc8 { width:11%; text-align:center; }
        .mrf-edit .tdi { width:100%; background:transparent; border:none; outline:none; font-family:inherit; font-size:inherit; color:#000; text-align:inherit; padding:0 1pt; }
        .mrf-edit .mrf-footer { font-size:10.5pt; margin-top:7pt; }
        .mrf-edit .mrf-ftop { display:flex; align-items:flex-start; }
        .mrf-edit .mrf-fc1 { flex:0 0 33%; padding-right:5pt; }
        .mrf-edit .mrf-fc2 { flex:0 0 33%; padding-right:5pt; }
        .mrf-edit .mrf-fc3 { flex:0 0 34%; }
        .mrf-edit .mrf-fheading { font-size:10.5pt; font-weight:600; margin-bottom:3pt; }
        .mrf-edit .mrf-frow { display:flex; align-items:flex-end; margin-bottom:4pt; font-size:10.5pt; }
        .mrf-edit .mrf-flabel { white-space:nowrap; padding-right:2pt; padding-bottom:1pt; flex-shrink:0; min-width:46pt; }
        .mrf-edit .mrf-fline { flex:1; border-bottom:1px solid #000; min-width:18mm; margin-bottom:1pt; }
        .mrf-edit .mrf-ffi { width:100%; background:transparent; border:none; outline:none; font-family:inherit; font-size:inherit; color:#000; padding:0 1pt; display:block; line-height:1.2; }
        .mrf-edit .mrf-ffi:focus { background: rgba(160,0,0,.04); }
        .mrf-edit .mrf-cbrow { display:flex; align-items:center; justify-content:space-between; margin-bottom:4pt; font-size:10.5pt; gap:4pt; }
        .mrf-edit .mrf-cb { width:11pt; height:11pt; border:1.2px solid #000; background:#fff; flex-shrink:0; cursor:pointer; appearance:none; -webkit-appearance:none; display:inline-block; position:relative; vertical-align:middle; }
        .mrf-edit .mrf-cb:checked::after { content:'✓'; position:absolute; top:-2pt; left:1pt; font-size:9pt; color:#000; }
        .mrf-edit .mrf-aadesh { margin-top:5pt; }
        .mrf-edit .mrf-fbot { display:flex; margin-top:14pt; }
        .mrf-edit .mrf-fb1 { flex:0 0 50%; padding-right:10pt; }
        .mrf-edit .mrf-fb2 { flex:0 0 50%; }
        .mrf-edit .err { color:#dc2626; font-size:8pt; }
        @media print {
          @page { size: A4 portrait; margin: 0; }
          .mrf-edit {
            width: 210mm; min-height: 297mm;
            padding: 10mm 14mm 10mm 16mm;
            margin: 0; box-shadow: none; border: none;
          }
          .mrf-fi, .tdi, .mrf-ffi { border-bottom-color: transparent !important; }
        }
      `}</style>

      <div className="overflow-x-auto print:overflow-visible">
      <div className="mrf-edit">

        {/* form number — fillable */}
        <div className="mrf-formno">
          <span style={{ whiteSpace: 'nowrap' }}>म.से.प. फारम नं.</span>
          <input {...register('form_no')} className="mrf-fi" style={{ minWidth: '28pt', maxWidth: '40pt' }} placeholder="४०१" />
        </div>

        {/* HEADER */}
        <div className="mrf-header">
          <p className="mrf-college-name">मनमोहन स्मृति पोलिटेक्निक</p>
          <p className="mrf-form-title">भाग फारम</p>
        </div>

        {/* META ROW */}
        <div className="mrf-meta">
          <div className="mrf-shree-wrap">
            <span className="mrf-shree-label">श्री</span>
            <input {...register('shree')} className="mrf-fi mrf-shree-fi" placeholder="" />
          </div>
          <div className="mrf-av-block">
            <div className="mrf-av-row">
              <span>आ.व.</span>
              <input {...register('fiscal_year')} className="mrf-fi mrf-av-fi" placeholder="" />
            </div>
            <div className="mrf-av-row">
              <span>भाग&nbsp;नं.</span>
              <input {...register('bhag_no')} className="mrf-fi" style={{ flex: 1, minWidth: '32mm' }} placeholder="" autoComplete="off" />
            </div>
            <div className="mrf-av-row" style={{ marginTop: '2pt' }}>
              <span>जेन्सी&nbsp;</span>
              <input {...register('jensi')} className="mrf-fi" style={{ flex: 1, minWidth: '24mm' }} placeholder="" />
              <span style={{ marginLeft: '6pt', whiteSpace: 'nowrap' }}>खाता पाना नं.</span>
              <input {...register('khata_pana_no')} className="mrf-fi" style={{ flex: 1, minWidth: '24mm' }} placeholder="" />
            </div>
          </div>
        </div>

        {/* Department (screen only label) */}
        <div className="mrf-dept-row print:hidden">
          <span style={{ whiteSpace: 'nowrap', paddingRight: '4pt', fontSize: '10.5pt' }}>विभाग :</span>
          <select
            {...register('department_id', { valueAsNumber: true })}
            className="mrf-dept-select"
          >
            <option value={0}>— विभाग छान्नुहोस् —</option>
            {departments?.map((d: Department) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        {errors.department_id && <p className="err print:hidden">{errors.department_id.message}</p>}

        {/* Date (screen only) */}
        <div className="print:hidden" style={{ marginBottom: '4pt' }}>
          <NepaliDatePicker
            value={watch('date_bs')}
            onChange={v => setValue('date_bs', v)}
            label="मिति (भाग गरेको मिति)"
            error={errors.date_bs?.message}
          />
        </div>

        {/* TABLE */}
        <table>
          <thead>
            <tr>
              <th className="mc1" rowSpan={2}>क्र.सं.</th>
              <th className="mc2" rowSpan={2}>जेन्सी<br />खाता पाना नं.</th>
              <th className="mc3" rowSpan={2}>सामानको नाम</th>
              <th className="mc4" rowSpan={2}>स्पेसिफिकेसन</th>
              <th colSpan={2}>भाग गरिएको</th>
              <th className="mc8" rowSpan={2}>कैफियत</th>
            </tr>
            <tr>
              <th className="mc5">एकाइ</th>
              <th className="mc6">परिमाण</th>
            </tr>
            <tr className="mrf-numrow">
              <th className="mc1">१</th>
              <th className="mc2">२</th>
              <th className="mc3">३</th>
              <th className="mc4">४</th>
              <th className="mc5">५</th>
              <th className="mc6">६</th>
              <th className="mc8">७</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const rowCount = Math.max(fields.length, 1)
              const rowHeight = Math.floor(TABLE_HEIGHT_PT / rowCount)
              const extraRow = fields.length === 0 ? 1 : 0
              const totalSlots = fields.length + extraRow
              const eachHeight = Math.floor(TABLE_HEIGHT_PT / Math.max(totalSlots, 1))
              return (
                <>
                  {fields.length === 0 && (
                    <tr style={{ height: TABLE_HEIGHT_PT }}>
                      {[1,2,3,4,5,6,7].map((_, ci) => (
                        <td key={ci} className={`mc${[1,2,3,4,5,6,8][ci] || 1}`} />
                      ))}
                    </tr>
                  )}
                  {fields.map((field, idx) => (
                    <tr key={field.id} style={{ height: eachHeight }}>
                      <td className="mc1" style={{ textAlign: 'center' }}>
                        {idx + 1}
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(idx)}
                            className="print:hidden block mx-auto mt-0.5 text-red-500 hover:text-red-700">
                            <Trash2 style={{ width: '10pt', height: '10pt' }} />
                          </button>
                        )}
                      </td>
                      <td className="mc2">
                        <input {...register(`items.${idx}.category`)} className="tdi" style={{ textAlign: 'center' }} placeholder="" />
                      </td>
                      <td className="mc3">
                        <input {...register(`items.${idx}.item_name`)} className="tdi" placeholder="" />
                        {errors.items?.[idx]?.item_name && <span className="err">{errors.items[idx]?.item_name?.message}</span>}
                      </td>
                      <td className="mc4">
                        <input {...register(`items.${idx}.specification`)} className="tdi" placeholder="" />
                      </td>
                      <td className="mc5">
                        <input {...register(`items.${idx}.unit`)} className="tdi" style={{ textAlign: 'center' }} placeholder="" />
                      </td>
                      <td className="mc6">
                        <input type="number" {...register(`items.${idx}.quantity`, { valueAsNumber: true })}
                          className="tdi" style={{ textAlign: 'center' }} placeholder="" min={1} />
                      </td>
                      <td className="mc8">
                        <input {...register(`items.${idx}.remarks`)} className="tdi" placeholder="" />
                      </td>
                    </tr>
                  ))}
                </>
              )
            })()}
          </tbody>
        </table>

        {/* Add row button — adds 2 rows at a time */}
        <button type="button"
          onClick={() => {
            append({ category: '', item_name: '', specification: '', unit: '', quantity: 1, remarks: '' })
            append({ category: '', item_name: '', specification: '', unit: '', quantity: 1, remarks: '' })
          }}
          className="print:hidden mt-2 text-sm flex items-center gap-1 text-gray-600 hover:text-gray-900"
          style={{ fontSize: '9pt', marginTop: '4pt' }}>
          <Plus style={{ width: '11pt', height: '11pt' }} />
          पंक्ति थप्नुहोस् (२)
        </button>

        {/* FOOTER */}
        <div className="mrf-footer">
          <div className="mrf-ftop">

            {/* Col 1 — भाग गर्नेको दस्तखत */}
            <div className="mrf-fc1">
              <div className="mrf-fheading">भाग गर्नेको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">नाम&nbsp;:</span>
                <span className="mrf-fline"><input {...register('bhag_naam')} className="mrf-ffi" placeholder="" /></span>
            </div>
            <div className="mrf-frow">
              <span className="mrf-flabel">मिति&nbsp;:</span>
              <span className="mrf-fline"><input {...register('bhag_miti')} className="mrf-ffi" placeholder="" /></span>
            </div>
            <div className="mrf-frow">
              <span className="mrf-flabel">प्रयोजन&nbsp;:</span>
              <span className="mrf-fline"><input {...register('bhag_prayojan')} className="mrf-ffi" placeholder="" /></span>
            </div>
          </div>

            {/* Col 2 — सिफारिस गर्नेको दस्तखत */}
            <div className="mrf-fc2">
              <div className="mrf-fheading">सिफारिस गर्नेको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">नाम&nbsp;:</span>
                <span className="mrf-fline"><input {...register('sif_naam')} className="mrf-ffi" placeholder="" /></span>
              </div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline"><input {...register('sif_miti')} className="mrf-ffi" placeholder="" /></span>
              </div>
              <div style={{ borderTop: '1px solid #000', marginTop: '20pt' }} />
            </div>

            {/* Col 3 — checkboxes + आदेश */}
            <div className="mrf-fc3">
              <div className="mrf-cbrow">
                <span>(क) बजरबाट खर्तेद गरि दिनु ।</span>
                <input type="checkbox" {...register('cb_k')} className="mrf-cb" />
              </div>
              <div className="mrf-cbrow">
                <span>(ख) मौजदातबाट दिनु ।</span>
                <input type="checkbox" {...register('cb_kh')} className="mrf-cb" />
              </div>
              <div className="mrf-aadesh">
                <div className="mrf-fheading">आदेश दिनेको दस्तखत:</div>
                <div className="mrf-frow">
                  <span className="mrf-flabel">मिति&nbsp;:</span>
                  <span className="mrf-fline"><input {...register('aadesh_miti')} className="mrf-ffi" placeholder="" /></span>
                </div>
              </div>
            </div>

          </div>

          {/* bottom row */}
          <div className="mrf-fbot">
            <div className="mrf-fb1">
              <div className="mrf-fheading">मालसामान बुझिमिहिताको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline"><input {...register('mal_miti')} className="mrf-ffi" placeholder="" /></span>
              </div>
            </div>
            <div className="mrf-fb2">
              <div className="mrf-fheading">जिल्ली खातामा चढाउने दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline"><input {...register('jilli_miti')} className="mrf-ffi" placeholder="" /></span>
              </div>
            </div>
          </div>

        </div>
      </div>
      </div>
      </form>
    </div>
  )
}
