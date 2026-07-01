/**
 * RepairOrderPrintForm
 * Pixel-perfect replica of the official "मर्मत आदेश" paper form.
 * Paper: मनमोहन स्मृति पोलिटेक्निक, हातिमुडा, मोरड
 * Layout: A4 portrait, exact margins, borders, typography, and spacing.
 *
 * PRINT MODE: inputs become invisible borders so the printed sheet
 * matches the original paper form exactly.
 */

import type { RepairOrder, Approval } from '@/types'
import { formatBsDate } from '@/lib/utils'

interface Props {
  form: RepairOrder
}

export function RepairOrderPrintForm({ form }: Props) {
  /* Resolve approval roles from the approvals array */
  const recommender = form.approvals?.find(
    (a: Approval) => a.role === 'department_head' || a.role === 'supervisor'
  )
  const approver = form.approvals?.find(
    (a: Approval) => a.role === 'principal' || a.role === 'admin'
  )

  return (
    <>
      {/* ── Global print-only styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Mukta:wght@400;600;700&display=swap');

        .ro-form * {
          box-sizing: border-box;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .ro-form {
          font-family: 'Noto Sans Devanagari', 'Mukta', Arial, sans-serif;
          font-size: 12pt;
          color: #000;
          background: #fff;
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          padding: 18mm 18mm 18mm 20mm;
          position: relative;
        }

        /* Screen: show as A4 sheet */
        @media screen {
          .ro-form {
            border: 1px solid #ccc;
            box-shadow: 0 2px 8px rgba(0,0,0,.15);
          }
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 18mm 18mm 18mm 20mm;
          }
          .ro-form {
            width: 100%;
            min-height: auto;
            padding: 0;
            margin: 0;
            box-shadow: none;
            border: none;
          }
          .ro-print-input {
            border: none !important;
            outline: none !important;
            background: transparent !important;
          }
        }

        /* ── Header ── */
        .ro-header {
          text-align: center;
          margin-bottom: 6pt;
        }
        .ro-college-name {
          font-size: 20pt;
          font-weight: 700;
          line-height: 1.2;
          margin: 0;
        }
        .ro-college-address {
          font-size: 11pt;
          font-weight: 400;
          margin: 1pt 0 3pt;
        }
        .ro-form-title {
          font-size: 16pt;
          font-weight: 700;
          margin: 2pt 0 0;
        }

        /* ── Address line ── */
        .ro-addressline {
          margin-top: 8pt;
          font-size: 11pt;
          display: flex;
          align-items: baseline;
          gap: 0;
        }
        .ro-addressline-label {
          white-space: nowrap;
          font-weight: 400;
        }
        .ro-dotted-line {
          flex: 1;
          border-bottom: 1px dotted #000;
          margin: 0 4pt 2pt;
          min-width: 40mm;
        }
        .ro-jyu {
          white-space: nowrap;
        }

        /* ── Body text lines ── */
        .ro-bodyline {
          font-size: 11pt;
          margin: 4pt 0;
          line-height: 1.6;
        }

        /* yase line with dotted expanse */
        .ro-yase-row {
          display: flex;
          align-items: baseline;
          font-size: 11pt;
          margin: 4pt 0;
          gap: 0;
          flex-wrap: nowrap;
        }
        .ro-yase-row .ro-dotted-mid {
          flex: 1;
          border-bottom: 1px dotted #000;
          margin: 0 4pt 2pt;
          min-width: 30mm;
        }
        .ro-yase-row .ro-tail {
          white-space: nowrap;
        }

        .ro-request-line {
          font-size: 11pt;
          margin: 4pt 0 10pt;
        }

        /* ── Main Table ── */
        .ro-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 10pt;
          font-size: 11pt;
        }
        .ro-table th,
        .ro-table td {
          border: 1.5px solid #000;
          padding: 2pt 4pt;
          vertical-align: middle;
        }
        .ro-table thead th {
          text-align: center;
          font-weight: 700;
          font-size: 11pt;
          background: #fff;
        }
        .ro-table tbody td {
          font-size: 11pt;
        }
        .ro-table .col-sn      { width: 10%; text-align: center; }
        .ro-table .col-desc    { width: 50%; }
        .ro-table .col-est     { width: 20%; text-align: center; }
        .ro-table .col-appd    { width: 20%; text-align: center; }
        .ro-table .data-row td { height: 22pt; }

        /* ── Footer signature row ── */
        .ro-footer-row {
          display: flex;
          justify-content: space-between;
          margin-top: 12pt;
          font-size: 11pt;
        }
        .ro-footer-item {
          white-space: nowrap;
        }

        /* ── Print inputs ── */
        .ro-print-input {
          background: transparent;
          border: none;
          border-bottom: 1px dotted #000;
          outline: none;
          font-family: inherit;
          font-size: inherit;
          color: #000;
          padding: 0 2pt;
          min-width: 30mm;
        }
        .ro-print-textarea {
          background: transparent;
          border: none;
          outline: none;
          font-family: inherit;
          font-size: inherit;
          color: #000;
          padding: 2pt;
          width: 100%;
          resize: none;
          display: block;
        }
      `}</style>

      {/* ════════════════════════════════════════════════════
          FORM BODY  –  matches paper layout line by line
          ════════════════════════════════════════════════════ */}
      <div className="ro-form">

        {/* ── Header ── */}
        <div className="ro-header">
          <p className="ro-college-name">मनमोहन स्मृति पोलिटेक्निक</p>
          <p className="ro-college-address">हातिमुडा, मोरड</p>
          <p className="ro-form-title">मर्मत आदेश</p>
        </div>

        {/* ── श्रीमान् ... ज्यू ── */}
        <div className="ro-addressline" style={{ marginTop: '10pt' }}>
          <span className="ro-addressline-label">श्रीमान्</span>
          <span className="ro-dotted-line" style={{ minWidth: '90mm' }}></span>
          <span className="ro-jyu">ज्यू</span>
        </div>

        {/* ── महाशय, ── */}
        <div className="ro-bodyline">महोशय,</div>

        {/* ── यस ... को मर्मत गर्न ... ── */}
        <div className="ro-yase-row">
          <span style={{ whiteSpace: 'nowrap' }}>&#x20;&#x20;&#x20;&#x20;यस</span>
          <span className="ro-dotted-mid" style={{ minWidth: '80mm' }}>
            {/* editable – item/equipment name */}
            <input
              className="ro-print-input"
              style={{ width: '100%' }}
              defaultValue={form.equipment_name}
              readOnly
            />
          </span>
          <span className="ro-tail">को मर्मत गर्न आवश्यक देखिएकोले सो को अनुमानित लागत</span>
        </div>

        {/* ── समेत ... ── */}
        <div className="ro-request-line">
          समेत उल्लेख गरी पेश गरेको छु, मर्मत आदेश पाउन अनुरोध छ ।
        </div>

        {/* ── Main Table ── */}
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
            {/* Row 1: actual problem description */}
            <tr className="data-row">
              <td className="col-sn" style={{ verticalAlign: 'top', paddingTop: '4pt' }}>1</td>
              <td className="col-desc" style={{ verticalAlign: 'top' }}>
                <textarea
                  className="ro-print-textarea"
                  style={{ minHeight: '80pt' }}
                  defaultValue={form.problem_description}
                  readOnly
                />
              </td>
              <td className="col-est" style={{ verticalAlign: 'top', paddingTop: '4pt' }}>
                {form.estimated_cost ? `रू ${form.estimated_cost.toLocaleString('ne-NP')}` : ''}
              </td>
              <td className="col-appd" style={{ verticalAlign: 'top', paddingTop: '4pt' }}>
                {form.approved_cost ? `रू ${form.approved_cost.toLocaleString('ne-NP')}` : ''}
              </td>
            </tr>
            {/* 4 empty writing rows to match paper form height */}
            {[...Array(4)].map((_, i) => (
              <tr key={i} className="data-row">
                <td className="col-sn"></td>
                <td className="col-desc"></td>
                <td className="col-est"></td>
                <td className="col-appd"></td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ── Footer: पेश गर्ने / सिफारिस गर्ने / सदर गर्ने ── */}
        <div className="ro-footer-row">
          <span className="ro-footer-item">
            पेश गर्ने :–&nbsp;
            <span style={{ display: 'inline-block', minWidth: '30mm', borderBottom: '1px solid #000' }}>
              {form.user?.name || ''}
            </span>
          </span>
          <span className="ro-footer-item">
            सिफारिस गर्ने :–&nbsp;
            <span style={{ display: 'inline-block', minWidth: '30mm', borderBottom: '1px solid #000' }}>
              {recommender?.user?.name || ''}
            </span>
          </span>
          <span className="ro-footer-item">
            सदर गर्ने :–&nbsp;
            <span style={{ display: 'inline-block', minWidth: '30mm', borderBottom: '1px solid #000' }}>
              {approver?.user?.name || ''}
            </span>
          </span>
        </div>

      </div>
    </>
  )
}
