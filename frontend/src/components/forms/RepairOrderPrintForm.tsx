import React from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { RepairOrder, Approval, Department } from '@/types'

interface Props {
  form: RepairOrder
  onChange?: (field: string, value: any) => void
  register?: (name: string, options?: any) => any
  errors?: Record<string, any>
  departments?: Department[]
  onAppendItem?: () => void
  onRemoveItem?: (index: number) => void
  itemsCount?: number
}

const RO_STYLES = [
  "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Mukta:wght@400;600;700&display=swap');",
  '.ro-form * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }',
  ".ro-form { font-family: 'Noto Sans Devanagari', 'Mukta', Arial, sans-serif; font-size: 11pt; color: #000; background: #fff; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 15mm 18mm 12mm 20mm; position: relative; display: flex; flex-direction: column; }",
  '@media screen { .ro-form { border: 1px solid #ccc; box-shadow: 0 2px 8px rgba(0,0,0,.15); } }',
  '@media print { @page { size: A4 portrait; margin: 0; } .ro-form { width: 210mm; min-height: 297mm; padding: 15mm 18mm 12mm 20mm; margin: 0; box-shadow: none; border: none; } .ro-screen-only { display: none !important; } .ro-print-input { border: none !important; background: transparent !important; } }',
  '.ro-header { text-align: center; margin-bottom: 8pt; }',
  '.ro-college-name { font-size: 22pt; font-weight: 700; line-height: 1.2; margin: 0; }',
  '.ro-college-address { font-size: 11pt; font-weight: 400; margin: 1pt 0 2pt; }',
  '.ro-form-title { font-size: 17pt; font-weight: 700; margin: 2pt 0 0; }',
  '.ro-shree-row { display: flex; align-items: baseline; margin: 10pt 0 4pt; font-size: 11pt; }',
  '.ro-shree-label { white-space: nowrap; padding-right: 4pt; }',
  '.ro-dotted-fill { flex: 1; border-bottom: 1px dotted #000; margin: 0 2pt 2pt; min-width: 60mm; padding: 0 2pt; font-size: 11pt; }',
  '.ro-jyu { white-space: nowrap; padding-left: 4pt; }',
  '.ro-bodyline { font-size: 11pt; margin: 2pt 0 4pt; }',
  '.ro-yase-row { display: flex; align-items: flex-end; font-size: 11pt; margin: 2pt 0 0; flex-wrap: wrap; }',
  '.ro-yase-row .ro-yase-fill { flex: 1; border-bottom: 1px dotted #000; margin: 0 2pt 2pt; min-width: 50mm; padding: 0 2pt; font-size: 11pt; }',
  '.ro-yase-row .ro-tail { white-space: nowrap; }',
  '.ro-request-line { font-size: 11pt; margin: 1pt 0 8pt; }',
  '.ro-table-wrap { flex: 1 1 auto; min-height: 0; }',
  '.ro-table { width: 100%; border-collapse: collapse; font-size: 11pt; height: 100%; table-layout: fixed; }',
  '.ro-table th, .ro-table td { border: 1.5px solid #000; padding: 2pt 4pt; vertical-align: top; }',
  '.ro-table thead th { text-align: center; font-weight: 700; background: #fff; vertical-align: middle; }',
  '.ro-table .col-sn { width: 7%; text-align: center; }',
  '.ro-table .col-desc { width: 51%; }',
  '.ro-table .col-est { width: 21%; text-align: center; }',
  '.ro-table .col-appd { width: 21%; text-align: center; }',
  '.ro-table tbody .data-row td { height: auto; }',
  '.ro-footer { display: flex; justify-content: space-between; margin-top: 10pt; font-size: 11pt; padding-top: 4pt; }',
  '.ro-footer-col { flex: 1; }',
  '.ro-footer-col:nth-child(2) { text-align: center; }',
  '.ro-footer-col:nth-child(3) { text-align: right; }',
  '.ro-footer-label { white-space: nowrap; }',
  '.ro-footer-name { display: inline-block; border-bottom: 1px solid #000; min-width: 30mm; padding: 0 2pt; }',
  '.ro-screen-only { background: #f8f8f8; border: 1px dashed #aaa; border-radius: 4px; padding: 6pt 8pt; margin: 4pt 0 8pt; font-size: 9.5pt; color: #555; }',
  '.ro-screen-only label { font-size: 9pt; color: #888; display: block; margin-bottom: 2pt; }',
  '.ro-print-input { background: transparent; border: none; border-bottom: 1px dotted #000; outline: none; font-family: inherit; font-size: inherit; color: #000; padding: 0 2pt; width: 100%; display: inline-block; }',
  '.ro-print-input:focus { background: rgba(160,0,0,.04); border-bottom-color: #A00000; }',
  '.ro-print-textarea { background: transparent; border: none; outline: none; font-family: inherit; font-size: inherit; color: #000; padding: 2pt; width: 100%; resize: none; display: block; height: 100%; }',
  '.ro-print-textarea:focus { background: rgba(160,0,0,.04); }',
  '.ro-err { color: #dc2626; font-size: 7pt; display: block; }',
].join('\n')

function getErr(errors: Record<string, any> | undefined, path: string): string | undefined {
  if (!errors) return
  const parts = path.split('.')
  let cur: any = errors
  for (const p of parts) {
    if (cur == null) return
    cur = cur[p]
  }
  return cur?.message
}

const TF = React.memo(function TF({
  value, field, style, multiline, editable, onChange, register, error,
}: {
  value?: string | number | null
  field: string
  style?: React.CSSProperties
  multiline?: boolean
  editable: boolean
  onChange?: (field: string, value: any) => void
  register?: (name: string, options?: any) => any
  error?: string
}) {
  if (editable && register) {
    const reg = multiline
      ? { ...register(field), className: 'ro-print-textarea' }
      : field.endsWith('estimated_cost') || field.endsWith('approved_cost')
        ? { ...register(field, { setValueAs: (v: string) => v === '' ? undefined : Number(v) }), className: 'ro-print-input' }
        : { ...register(field), className: 'ro-print-input' }
    return (
      <>
        {multiline ? (
          <textarea {...reg} style={style} />
        ) : (
          <input {...reg} style={style} />
        )}
        {error && <span className="ro-err">{error}</span>}
      </>
    )
  }
  const raw = value ?? ''
  const v = (typeof raw === 'number' && isNaN(raw)) ? '' : raw
  if (editable && multiline) {
    return (
      <textarea
        className="ro-print-textarea"
        value={String(v)}
        onChange={e => onChange?.(field, e.target.value)}
        style={style}
      />
    )
  }
  if (editable) {
    return (
      <input
        className="ro-print-input"
        value={String(v)}
        onChange={e => onChange?.(field, e.target.value)}
        style={style}
      />
    )
  }
  return <span style={style}>{String(v)}</span>
})

const DottedField = React.memo(function DottedField({
  value, field, style, className, editable, onChange, register, error,
}: {
  value?: string | null
  field: string
  style?: React.CSSProperties
  className?: string
  editable: boolean
  onChange?: (field: string, value: any) => void
  register?: (name: string, options?: any) => any
  error?: string
}) {
  if (editable && register) {
    return (
      <>
        <input {...register(field)} className={className ?? 'ro-print-input'} style={{ flex: 1, minWidth: '50mm', ...style }} />
        {error && <span className="ro-err">{error}</span>}
      </>
    )
  }
  const v = value ?? ''
  if (editable) {
    return (
      <input
        className="ro-print-input"
        value={v}
        onChange={e => onChange?.(field, e.target.value)}
        style={{ flex: 1, minWidth: '50mm', ...style }}
      />
    )
  }
  return (
    <span className={className ?? 'ro-dotted-fill'} style={style}>
      {v}
    </span>
  )
})

export function RepairOrderPrintForm({ form, onChange, register, errors, departments, onAppendItem, onRemoveItem, itemsCount }: Props) {
  const isEditable = !!(onChange || register)

  const recommender = form.approvals?.find(
    (a: Approval) => a.role === 'department_head' || a.role === 'supervisor'
  )
  const approver = form.approvals?.find(
    (a: Approval) => a.role === 'principal' || a.role === 'admin'
  )

  const items = (form as any).items || []
  const count = itemsCount ?? items.length ?? 1

  return (
    <>
      <style>{RO_STYLES}</style>

      <div className="ro-form">

        <div className="ro-header">
          <p className="ro-college-name">मनमोहन स्मृति पोलिटेक्निक</p>
          <p className="ro-college-address">हात्तिमुडा, मोरङ</p>
          <p className="ro-form-title">मर्मत आदेश</p>
        </div>

        <div className="ro-shree-row">
          <span className="ro-shree-label">श्रीमान्</span>
          <DottedField
            field="shree"
            value={(form as any).shree ?? form.department?.name}
            editable={isEditable}
            onChange={onChange}
            register={register}
            error={getErr(errors, 'shree')}
            className="ro-dotted-fill"
            style={{ flex: 1, minWidth: '80mm' }}
          />
          <span className="ro-jyu">ज्यू</span>
        </div>

        <div className="ro-bodyline">महोदय,</div>

        <div className="ro-yase-row">
          <span style={{ whiteSpace: 'nowrap', paddingRight: '4pt' }}>यस</span>
          <DottedField
            field="equipment_name"
            value={form.equipment_name}
            editable={isEditable}
            onChange={onChange}
            register={register}
            error={getErr(errors, 'equipment_name')}
            className="ro-yase-fill"
            style={{ flex: 1, minWidth: '60mm' }}
          />
          <span className="ro-tail">को समंत गर्न आवश्यक देखिएकोले सो को अनुमानित लागत</span>
        </div>

        <div className="ro-request-line">
          समेत उल्लेख गरी पेश गरेको छु, मर्मत आदेश पाउन अनुरोध छ ।
        </div>

        <div className="ro-table-wrap">
          {(() => {
            const TABLE_BODY_HEIGHT = 460
            const rowCount = Math.max(count, 1)
            const rowHeight = Math.floor(TABLE_BODY_HEIGHT / rowCount)
            return (
              <table className="ro-table">
                <thead>
                  <tr>
                    <th className="col-sn">सि.नं.</th>
                    <th className="col-desc">मर्मत विवरण</th>
                    <th className="col-est">अनुमानित लागत</th>
                    <th className="col-appd">स्वीकृत रकम</th>
                  </tr>
                </thead>
                <tbody>
                  {Array(rowCount).fill(null).map((_, idx) => {
                    const item = items[idx] || {}
                    const sn = idx + 1
                    return (
                      <tr key={idx} className="data-row" style={{ height: rowHeight }}>
                        <td className="col-sn" style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          {sn}
                          {isEditable && count > 1 && (
                            <button type="button" onClick={() => onRemoveItem?.(idx)}
                              className="print:hidden block mx-auto mt-0.5 text-red-500 hover:text-red-700">
                              <Trash2 style={{ width: '10pt', height: '10pt' }} />
                            </button>
                          )}
                        </td>
                        <td className="col-desc">
                          <TF field={`items.${idx}.problem_description`} value={item.problem_description} multiline editable={isEditable} onChange={onChange} register={register} error={getErr(errors, `items.${idx}.problem_description`)} style={{ width: '100%', height: rowHeight - 8 }} />
                        </td>
                        <td className="col-est" style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <TF field={`items.${idx}.estimated_cost`} value={item.estimated_cost} editable={isEditable} onChange={onChange} register={register} error={getErr(errors, `items.${idx}.estimated_cost`)} style={{ textAlign: 'center', width: '100%' }} />
                        </td>
                        <td className="col-appd" style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <TF field={`items.${idx}.approved_cost`} value={item.approved_cost} editable={isEditable} onChange={onChange} register={register} error={getErr(errors, `items.${idx}.approved_cost`)} style={{ textAlign: 'center', width: '100%' }} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )
          })()}
        </div>

        {isEditable && (
          <button type="button" onClick={onAppendItem}
            className="print:hidden mt-2 text-sm flex items-center gap-1 text-gray-600 hover:text-gray-900"
            style={{ fontSize: '9pt', marginTop: '4pt' }}>
            <Plus style={{ width: '11pt', height: '11pt' }} />
            पंक्ति थप्नुहोस्
          </button>
        )}

        <div className="ro-footer">
          <div className="ro-footer-col">
            <span className="ro-footer-label">पेश गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="presenter_name" value={form.presenter_name ?? form.user?.name} editable={isEditable} onChange={onChange} register={register} error={getErr(errors, 'presenter_name')} />
            </span>
          </div>
          <div className="ro-footer-col">
            <span className="ro-footer-label">सिफारिश गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="recommender_name" value={form.recommender_name ?? recommender?.user?.name} editable={isEditable} onChange={onChange} register={register} error={getErr(errors, 'recommender_name')} />
            </span>
          </div>
          <div className="ro-footer-col">
            <span className="ro-footer-label">सदर गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="approver_name" value={form.approver_name ?? approver?.user?.name} editable={isEditable} onChange={onChange} register={register} error={getErr(errors, 'approver_name')} />
            </span>
          </div>
        </div>

      </div>
    </>
  )
}
