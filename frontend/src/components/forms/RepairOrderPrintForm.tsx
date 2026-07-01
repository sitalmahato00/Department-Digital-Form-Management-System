/**
 * RepairOrderPrintForm
 * Pixel-perfect replica of the official "मर्मत आदेश" paper form.
 * Paper: मनमोहन स्मृति पोलिटेक्निक, हात्तिमुडा, मोरङ
 * Layout: A4 portrait — matches the physical form exactly.
 */

import React from 'react'
import type { RepairOrder, Approval, Department } from '@/types'
import { NepaliDatePicker } from '@/components/nepali-date/NepaliDatePicker'

interface Props {
  form: RepairOrder
  onChange?: (field: string, value: any) => void
  departments?: Department[]
}

const RO_STYLES = [
  "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Mukta:wght@400;600;700&display=swap');",
  '.ro-form * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }',
  ".ro-form { font-family: 'Noto Sans Devanagari', 'Mukta', Arial, sans-serif; font-size: 11pt; color: #000; background: #fff; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 15mm 18mm 12mm 20mm; position: relative; display: flex; flex-direction: column; }",
  '@media screen { .ro-form { border: 1px solid #ccc; box-shadow: 0 2px 8px rgba(0,0,0,.15); } }',
  '@media print { @page { size: A4 portrait; margin: 0; } .ro-form { width: 210mm; min-height: 297mm; padding: 15mm 18mm 12mm 20mm; margin: 0; box-shadow: none; border: none; } .ro-screen-only { display: none !important; } .ro-print-input { border: none !important; background: transparent !important; } }',
  /* Header */
  '.ro-header { text-align: center; margin-bottom: 8pt; }',
  '.ro-college-name { font-size: 22pt; font-weight: 700; line-height: 1.2; margin: 0; }',
  '.ro-college-address { font-size: 11pt; font-weight: 400; margin: 1pt 0 2pt; }',
  '.ro-form-title { font-size: 17pt; font-weight: 700; margin: 2pt 0 0; }',
  /* Address / shree line */
  '.ro-shree-row { display: flex; align-items: baseline; margin: 10pt 0 4pt; font-size: 11pt; }',
  '.ro-shree-label { white-space: nowrap; padding-right: 4pt; }',
  '.ro-dotted-fill { flex: 1; border-bottom: 1px dotted #000; margin: 0 2pt 2pt; min-width: 60mm; padding: 0 2pt; font-size: 11pt; }',
  '.ro-jyu { white-space: nowrap; padding-left: 4pt; }',
  /* Body lines */
  '.ro-bodyline { font-size: 11pt; margin: 2pt 0 4pt; }',
  '.ro-yase-row { display: flex; align-items: flex-end; font-size: 11pt; margin: 2pt 0 0; flex-wrap: wrap; }',
  '.ro-yase-row .ro-yase-fill { flex: 1; border-bottom: 1px dotted #000; margin: 0 2pt 2pt; min-width: 50mm; padding: 0 2pt; font-size: 11pt; }',
  '.ro-yase-row .ro-tail { white-space: nowrap; }',
  '.ro-request-line { font-size: 11pt; margin: 1pt 0 8pt; }',
  /* Table */
  '.ro-table-wrap { flex: 1 1 auto; min-height: 0; }',
  '.ro-table { width: 100%; border-collapse: collapse; font-size: 11pt; height: 100%; table-layout: fixed; }',
  '.ro-table th, .ro-table td { border: 1.5px solid #000; padding: 2pt 4pt; vertical-align: top; }',
  '.ro-table thead th { text-align: center; font-weight: 700; background: #fff; vertical-align: middle; }',
  '.ro-table .col-sn { width: 9%; text-align: center; }',
  '.ro-table .col-desc { width: 51%; }',
  '.ro-table .col-est { width: 20%; text-align: center; }',
  '.ro-table .col-appd { width: 20%; text-align: center; }',
  '.ro-table tbody .data-row td { height: 36pt; }',
  '.ro-table .first-row td { height: 80pt; }',
  /* Footer */
  '.ro-footer { display: flex; justify-content: space-between; margin-top: 10pt; font-size: 11pt; padding-top: 4pt; }',
  '.ro-footer-col { flex: 1; }',
  '.ro-footer-col:nth-child(2) { text-align: center; }',
  '.ro-footer-col:nth-child(3) { text-align: right; }',
  '.ro-footer-label { white-space: nowrap; }',
  '.ro-footer-name { display: inline-block; border-bottom: 1px solid #000; min-width: 30mm; padding: 0 2pt; }',
  /* Screen-only controls */
  '.ro-screen-only { background: #f8f8f8; border: 1px dashed #aaa; border-radius: 4px; padding: 6pt 8pt; margin: 4pt 0 8pt; font-size: 9.5pt; color: #555; }',
  '.ro-screen-only label { font-size: 9pt; color: #888; display: block; margin-bottom: 2pt; }',
  /* Editable inputs */
  '.ro-print-input { background: transparent; border: none; border-bottom: 1px dotted #000; outline: none; font-family: inherit; font-size: inherit; color: #000; padding: 0 2pt; width: 100%; display: inline-block; }',
  '.ro-print-input:focus { background: rgba(160,0,0,.04); border-bottom-color: #A00000; }',
  '.ro-print-textarea { background: transparent; border: none; outline: none; font-family: inherit; font-size: inherit; color: #000; padding: 2pt; width: 100%; resize: none; display: block; height: 100%; min-height: 76pt; }',
  '.ro-print-textarea:focus { background: rgba(160,0,0,.04); }',
].join('\n')

export function RepairOrderPrintForm({ form, onChange, departments }: Props) {
  const isEditable = !!onChange

  const recommender = form.approvals?.find(
    (a: Approval) => a.role === 'department_head' || a.role === 'supervisor'
  )
  const approver = form.approvals?.find(
    (a: Approval) => a.role === 'principal' || a.role === 'admin'
  )

  /* Inline text field: input when editable, plain text span when view-only */
  const TF = ({
    value,
    field,
    style,
    multiline,
  }: {
    value?: string | number | null
    field: string
    style?: React.CSSProperties
    multiline?: boolean
  }) => {
    const v = value ?? ''
    if (isEditable && multiline) {
      return (
        <textarea
          className="ro-print-textarea"
          value={String(v)}
          onChange={e => onChange!(field, e.target.value)}
          style={style}
        />
      )
    }
    if (isEditable) {
      return (
        <input
          className="ro-print-input"
          value={String(v)}
          onChange={e => onChange!(field, e.target.value)}
          style={style}
        />
      )
    }
    return <span style={style}>{String(v)}</span>
  }

  /* Dotted fill line that shows text inline */
  const DottedField = ({
    value,
    field,
    style,
    className,
  }: {
    value?: string | null
    field: string
    style?: React.CSSProperties
    className?: string
  }) => {
    const v = value ?? ''
    if (isEditable) {
      return (
        <input
          className="ro-print-input"
          value={v}
          onChange={e => onChange!(field, e.target.value)}
          style={{ flex: 1, minWidth: '50mm', ...style }}
        />
      )
    }
    return (
      <span className={className ?? 'ro-dotted-fill'} style={style}>
        {v}
      </span>
    )
  }

  return (
    <>
      <style>{RO_STYLES}</style>

      <div className="ro-form">

        {/* ══ HEADER ══ */}
        <div className="ro-header">
          <p className="ro-college-name">मनमोहन स्मृति पोलिटेक्निक</p>
          <p className="ro-college-address">हात्तिमुडा, मोरङ</p>
          <p className="ro-form-title">मर्मत आदेश</p>
        </div>

        {/* Screen-only: मिति + विभाग (not on paper form) */}
        {isEditable && (
          <div className="ro-screen-only" style={{ display: 'flex', gap: '12pt' }}>
            <div style={{ flex: 1 }}>
              <label>मिति</label>
              <NepaliDatePicker value={form.date_bs ?? ''} onChange={v => onChange!('date_bs', v)} />
            </div>
            <div style={{ flex: 1 }}>
              <label>विभाग</label>
              {departments && departments.length ? (
                <select
                  value={(form.department_id as any) ?? ''}
                  onChange={e => onChange!('department_id', Number(e.target.value))}
                  style={{ width: '100%', padding: '3px 6px', borderRadius: 4, border: '1px solid #ccc', fontFamily: 'inherit', fontSize: 'inherit' }}
                >
                  <option value="">— छान्नुहोस् —</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              ) : (
                <input className="ro-print-input" value={form.department?.name ?? ''} onChange={e => onChange!('department_name', e.target.value)} />
              )}
            </div>
          </div>
        )}

        {/* ══ श्रीमान् ........ ज्यू ══ */}
        <div className="ro-shree-row">
          <span className="ro-shree-label">श्रीमान्</span>
          <DottedField
            field="shree"
            value={(form as any).shree ?? form.department?.name}
            className="ro-dotted-fill"
            style={{ flex: 1, minWidth: '80mm' }}
          />
          <span className="ro-jyu">ज्यू</span>
        </div>

        {/* ══ महोदय, ══ */}
        <div className="ro-bodyline">महोदय,</div>

        {/* ══ यस ........ को समंत गर्न... ══ */}
        <div className="ro-yase-row">
          <span style={{ whiteSpace: 'nowrap', paddingRight: '4pt' }}>यस</span>
          <DottedField
            field="equipment_name"
            value={form.equipment_name}
            className="ro-yase-fill"
            style={{ flex: 1, minWidth: '60mm' }}
          />
          <span className="ro-tail">को समंत गर्न आवश्यक देखिएकोले सो को अनुमानित लागत</span>
        </div>

        {/* ══ समेत उल्लेख... ══ */}
        <div className="ro-request-line">
          समेत उल्लेख गरी पेश गरेको छु, मर्मत आदेश पाउन अनुरोध छ ।
        </div>

        {/* ══ MAIN TABLE ══ */}
        <div className="ro-table-wrap">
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
              {/* Row 1 — data row (tall) */}
              <tr className="data-row first-row">
                <td className="col-sn" style={{ textAlign: 'center' }}>१</td>
                <td className="col-desc">
                  <TF field="problem_description" value={form.problem_description} multiline style={{ width: '100%', minHeight: '76pt' }} />
                </td>
                <td className="col-est" style={{ textAlign: 'center' }}>
                  <TF field="estimated_cost" value={form.estimated_cost} style={{ textAlign: 'center', width: '100%' }} />
                </td>
                <td className="col-appd" style={{ textAlign: 'center' }}>
                  <TF field="approved_cost" value={(form as any).approved_cost} style={{ textAlign: 'center', width: '100%' }} />
                </td>
              </tr>
              {/* Remaining empty rows to fill A4 */}
              {[...Array(6)].map((_, i) => (
                <tr key={i} className="data-row">
                  <td className="col-sn"></td>
                  <td className="col-desc"></td>
                  <td className="col-est"></td>
                  <td className="col-appd"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ══ FOOTER ══ */}
        <div className="ro-footer">
          <div className="ro-footer-col">
            <span className="ro-footer-label">पेश गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="presenter_name" value={form.presenter_name ?? form.user?.name} />
            </span>
          </div>
          <div className="ro-footer-col">
            <span className="ro-footer-label">सिफारिश गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="recommender_name" value={form.recommender_name ?? recommender?.user?.name} />
            </span>
          </div>
          <div className="ro-footer-col">
            <span className="ro-footer-label">सदर गर्ने :– </span>
            <span className="ro-footer-name">
              <TF field="approver_name" value={form.approver_name ?? approver?.user?.name} />
            </span>
          </div>
        </div>

      </div>
    </>
  )
}
