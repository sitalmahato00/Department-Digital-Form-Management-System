/**
 * MaterialRequestPrintForm
 * Pixel-perfect replica of the official "भाग फारम" — म.से.प. फारम नं. ४०१
 * Full A4 page. Table body expands to fill all remaining vertical space.
 * All footer fields blank and manually fillable. No Cod/प्र.सु.
 */

import { useState } from 'react'
import type { MaterialRequest, MaterialRequestItem } from '@/types'

interface Props {
  form: MaterialRequest
}

// Keep printed detail forms visually full by rendering this many rows.
const MIN_ROWS = 20

export function MaterialRequestPrintForm({ form }: Props) {
  const items = form.items ?? []
  const rows: (MaterialRequestItem | null)[] = [
    ...items,
    ...Array(Math.max(0, MIN_ROWS - items.length)).fill(null),
  ]

  const [bhagNaam,     setBhagNaam]     = useState((form as any).bhag_naam ?? '')
  const [bhagMiti,     setBhagMiti]     = useState((form as any).bhag_miti ?? '')
  const [bhagPrayojan, setBhagPrayojan] = useState((form as any).bhag_prayojan ?? '')
  const [sifNaam,      setSifNaam]      = useState((form as any).sif_naam ?? '')
  const [sifMiti,      setSifMiti]      = useState((form as any).sif_miti ?? '')
  const [aadeshMiti,   setAadeshMiti]   = useState((form as any).aadesh_miti ?? '')
  const [malMiti,      setMalMiti]      = useState((form as any).mal_miti ?? '')
  const [jilliMiti,    setJilliMiti]    = useState((form as any).jilli_miti ?? '')
  const [cbK,          setCbK]          = useState((form as any).cb_k ?? false)
  const [cbKh,         setCbKh]         = useState((form as any).cb_kh ?? false)

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Mukta:wght@400;600;700&display=swap');

        .mrf * {
          box-sizing: border-box;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        /* ── A4 shell: flex column, exactly 297mm tall ── */
        .mrf {
          font-family: 'Noto Sans Devanagari', 'Mukta', Arial, sans-serif;
          font-size: 10.5pt;
          color: #000;
          background: #fff;
          width: 210mm;
          margin: 0 auto;
          padding: 10mm 14mm 10mm 16mm;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        @media screen {
          .mrf { border: 1px solid #bbb; box-shadow: 0 2px 10px rgba(0,0,0,.12); }
        }
        @media print {
          @page { size: A4 portrait; margin: 10mm 14mm 10mm 16mm; }
          .mrf {
            width: 100%; min-height: 277mm; padding: 0; margin: 0;
            box-shadow: none; border: none;
          }
          .mrf-input { border: none !important; background: transparent !important; outline: none !important; }
          .mrf-cb    { border: 1.2px solid #000 !important; }
        }

        /* ── Form number: absolute top-right ── */
        .mrf-formno {
          position: absolute;
          top: 10mm; right: 14mm;
          font-size: 8pt;
          line-height: 1.3;
          text-align: right;
        }
        @media print { .mrf-formno { top: 0; right: 0; } }

        /* ── Header ── */
        .mrf-header {
          text-align: center;
          flex-shrink: 0;
          padding: 0 28mm;
        }
        .mrf-college-name {
          font-size: 21pt;
          font-weight: 800;
          margin: 0;
          line-height: 1.15;
        }
        .mrf-form-title {
          font-size: 16pt;
          font-weight: 700;
          margin: 2pt 0 0;
          line-height: 1.2;
        }

        /* ── Meta row (श्री line + आ.व./भाग नं.) ── */
        .mrf-meta {
          display: flex;
          align-items: flex-end;
          margin-top: 5pt;
          margin-bottom: 4pt;
          flex-shrink: 0;
        }
        .mrf-shree-wrap {
          display: flex;
          align-items: flex-end;
          flex: 1;
          min-width: 0;
        }
        .mrf-shree-label {
          white-space: nowrap;
          padding-right: 3pt;
          padding-bottom: 2pt;
        }
        .mrf-shree-line {
          flex: 1;
          border-bottom: 1px solid #000;
          margin-bottom: 2pt;
          min-width: 40mm;
        }
        .mrf-av-block {
          flex: 0 0 auto;
          padding-left: 8pt;
          font-size: 10.5pt;
          line-height: 1.75;
        }
        .mrf-av-row {
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          white-space: nowrap;
          gap: 3pt;
        }
        .mrf-av-dotline {
          display: inline-block;
          border-bottom: 1px solid #000;
          min-width: 32mm;
          margin-bottom: 2pt;
          vertical-align: bottom;
        }

        /* ── Table wrapper — natural height, no stretching ── */
        /* Allow table wrapper to grow and fill available vertical space in the page
           but reserve bottom space so the footer is never overlapped. */
        .mrf-table-wrap {
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          padding-bottom: 80pt; /* reserve footer area */
        }

        /* ── Table ── */
        .mrf-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 10pt;
          table-layout: fixed;
          /* Close the bottom edge with a solid border */
          border-bottom: 1px solid #000;
          height: calc(100% - 80pt); /* leave space for footer */
        }
        .mrf-table th,
        .mrf-table td {
          border: 1px solid #000;
          padding: 1.5pt 3pt;
          vertical-align: middle;
          overflow: hidden;
        }
        .mrf-table thead th {
          text-align: center;
          font-weight: 700;
          font-size: 10pt;
          background: #fff;
          line-height: 1.3;
        }

        /* Fixed row height for body rows — enough for handwriting */
        .mrf-table tbody tr td {
          height: 26pt;
        }

        /* Ensure the page and root elements have no default margins when printing */
        @media print {
          html, body { height: 100%; margin: 0; }
        }

        /* Column widths */
        .mc1 { width: 6%;  text-align: center; }
        .mc2 { width: 11%; text-align: center; }
        .mc3 { width: 28%; }
        .mc4 { width: 23%; }
        .mc5 { width: 10%; text-align: center; }
        .mc6 { width: 10%; text-align: center; }
        .mc7 { width: 12%; text-align: center; }

        .mrf-numrow th { font-size: 9pt; font-weight: 700; padding: 1pt 3pt; }

        /* ── Footer — fixed at bottom, never grows ── */
        .mrf-footer {
          flex-shrink: 0;
          font-size: 10.5pt;
          padding-top: 7pt;
        }

        /* Three-column top row */
        .mrf-ftop { display: flex; align-items: flex-start; }
        .mrf-fc1  { flex: 0 0 33%; padding-right: 5pt; }
        .mrf-fc2  { flex: 0 0 33%; padding-right: 5pt; }
        .mrf-fc3  { flex: 0 0 34%; }

        .mrf-fheading { font-size: 10.5pt; font-weight: 600; margin-bottom: 3pt; }

        /* Field row: label + underline */
        .mrf-frow {
          display: flex;
          align-items: flex-end;
          margin-bottom: 4pt;
          font-size: 10.5pt;
        }
        .mrf-flabel {
          white-space: nowrap;
          padding-right: 2pt;
          padding-bottom: 1pt;
          flex-shrink: 0;
          min-width: 46pt;
        }
        .mrf-fline {
          flex: 1;
          border-bottom: 1px solid #000;
          min-width: 18mm;
          margin-bottom: 1pt;
        }
        .mrf-input {
          background: transparent;
          border: none;
          outline: none;
          font-family: inherit;
          font-size: inherit;
          color: #000;
          padding: 0 1pt;
          width: 100%;
          line-height: 1.2;
          display: block;
        }

        /* Checkboxes */
        .mrf-cbrow {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 4pt;
          font-size: 10.5pt;
          gap: 4pt;
        }
        .mrf-cb {
          width: 11pt;
          height: 11pt;
          border: 1.2px solid #000;
          background: #fff;
          flex-shrink: 0;
          cursor: pointer;
          appearance: none;
          -webkit-appearance: none;
          display: inline-block;
          position: relative;
          vertical-align: middle;
        }
        .mrf-cb:checked::after {
          content: '✓';
          position: absolute;
          top: -2pt; left: 1pt;
          font-size: 9pt;
          color: #000;
        }

        .mrf-aadesh { margin-top: 5pt; }

        /* Bottom two-column row */
        .mrf-fbot { display: flex; margin-top: 14pt; }
        .mrf-fb1  { flex: 0 0 50%; padding-right: 10pt; }
        .mrf-fb2  { flex: 0 0 50%; }
      `}</style>

      <div className="mrf">

        {/* ── म.से.प. फारम नं. (top-right, fillable) ── */}
        <div className="mrf-formno" style={{ display: 'flex', alignItems: 'center', gap: '2pt' }}>
          <span style={{ whiteSpace: 'nowrap', fontSize: '8pt' }}>म.से.प. फारम नं.</span>
          <input
            className="mrf-input"
            style={{ minWidth: '24pt', maxWidth: '36pt', borderBottom: '1px dotted #000', fontSize: '8pt' }}
            value={(form as any).form_no ?? '४०१'}
            readOnly
          />
        </div>

        {/* ══ HEADER ══ */}
        <div className="mrf-header">
          <p className="mrf-college-name">मनमोहन स्मृति पोलिटेक्निक</p>
          <p className="mrf-form-title">भाग फारम</p>
        </div>

        {/* ══ META ══ */}
        <div className="mrf-meta">
          <div className="mrf-shree-wrap">
            <span className="mrf-shree-label">श्री</span>
            <span className="mrf-shree-line">
              <input className="mrf-input" value={(form as any).shree ?? ''} readOnly />
            </span>
          </div>
          <div className="mrf-av-block">
            <div className="mrf-av-row">
              <span>आ.व.</span>
              <span className="mrf-av-dotline">
                <input className="mrf-input" value={(form as any).fiscal_year ?? form.date_bs?.substring(0, 7) ?? ''} readOnly />
              </span>
            </div>
            <div className="mrf-av-row">
              <span>भाग&nbsp;नं.</span>
              <span className="mrf-av-dotline">
                <input className="mrf-input" value={(form as any).bhag_no ?? form.request_number} readOnly />
              </span>
            </div>
          </div>
        </div>

        {/* ══ TABLE — fills all remaining space ══ */}
        <div className="mrf-table-wrap">
          <table className="mrf-table">
            <thead>
              <tr>
                <th className="mc1" rowSpan={2}>क्र.सं.</th>
                <th className="mc2" rowSpan={2}>जेन्सी<br />खाता पाना नं.</th>
                <th className="mc3" rowSpan={2}>सामानको नाम</th>
                <th className="mc4" rowSpan={2}>स्पेसिफिकेसन</th>
                <th colSpan={2}>भाग गरिएको</th>
                <th className="mc7" rowSpan={2}>कैफियत</th>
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
                <th className="mc7">७</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item, idx) => (
                <tr key={idx}>
                  <td className="mc1">{item ? idx + 1 : ''}</td>
                  <td className="mc2">
                    {item
                      ? (item as MaterialRequestItem & { category?: string }).category ?? '-'
                      : ''}
                  </td>
                  <td className="mc3">{item?.item_name ?? ''}</td>
                  <td className="mc4">{item?.specification ?? ''}</td>
                  <td className="mc5">{item?.unit ?? ''}</td>
                  <td className="mc6">{item ? item.quantity : ''}</td>
                  <td className="mc7">{item?.remarks ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ══ FOOTER ══ */}
        <div className="mrf-footer">

          {/* top three columns */}
          <div className="mrf-ftop">

            {/* Col 1 — भाग गर्नेको दस्तखत */}
            <div className="mrf-fc1">
              <div className="mrf-fheading">भाग गर्नेको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">नाम&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={bhagNaam} onChange={e => setBhagNaam(e.target.value)} />
                </span>
              </div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={bhagMiti} onChange={e => setBhagMiti(e.target.value)} />
                </span>
              </div>
              <div className="mrf-frow">
                <span className="mrf-flabel">प्रयोजन&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={bhagPrayojan} onChange={e => setBhagPrayojan(e.target.value)} />
                </span>
              </div>
            </div>

            {/* Col 2 — सिफारिस गर्नेको दस्तखत */}
            <div className="mrf-fc2">
              <div className="mrf-fheading">सिफारिस गर्नेको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">नाम&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={sifNaam} onChange={e => setSifNaam(e.target.value)} />
                </span>
              </div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={sifMiti} onChange={e => setSifMiti(e.target.value)} />
                </span>
              </div>
              {/* signature underline */}
              <div style={{ borderTop: '1px solid #000', marginTop: '20pt' }} />
            </div>

            {/* Col 3 — checkboxes + आदेश दिनेको दस्तखत */}
            <div className="mrf-fc3">
              <div className="mrf-cbrow">
                <span>(क) बजरबाट खर्तेद गरि दिनु ।</span>
                <input type="checkbox" className="mrf-cb" checked={cbK}  onChange={e => setCbK(e.target.checked)} />
              </div>
              <div className="mrf-cbrow">
                <span>(ख) मौजदातबाट दिनु ।</span>
                <input type="checkbox" className="mrf-cb" checked={cbKh} onChange={e => setCbKh(e.target.checked)} />
              </div>
              <div className="mrf-aadesh">
                <div className="mrf-fheading">आदेश दिनेको दस्तखत:</div>
                <div className="mrf-frow">
                  <span className="mrf-flabel">मिति&nbsp;:</span>
                  <span className="mrf-fline">
                    <input className="mrf-input" value={aadeshMiti} onChange={e => setAadeshMiti(e.target.value)} />
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* bottom two columns */}
          <div className="mrf-fbot">
            <div className="mrf-fb1">
              <div className="mrf-fheading">मालसामान बुझिमिहिताको दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={malMiti} onChange={e => setMalMiti(e.target.value)} />
                </span>
              </div>
            </div>
            <div className="mrf-fb2">
              <div className="mrf-fheading">जिल्ली खातामा चढाउने दस्तखत:</div>
              <div className="mrf-frow">
                <span className="mrf-flabel">मिति&nbsp;:</span>
                <span className="mrf-fline">
                  <input className="mrf-input" value={jilliMiti} onChange={e => setJilliMiti(e.target.value)} />
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
