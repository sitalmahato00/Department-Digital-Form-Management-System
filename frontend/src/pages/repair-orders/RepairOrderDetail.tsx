import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { repairOrderService } from '@/services/repair-order.service'
import { RepairOrderPrintForm } from '@/components/forms/RepairOrderPrintForm'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { t } from '@/i18n'
import { formatBsDate } from '@/lib/utils'
import { ArrowLeft, Printer, FileDown, Edit, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Approval } from '@/types'

export function RepairOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showDelete, setShowDelete] = useState(false)

  const { data: form, isLoading } = useQuery({
    queryKey: ['repair-order', id],
    queryFn: () => repairOrderService.getById(Number(id)),
    enabled: !!id,
  })

  useEffect(() => {
    if (form && new URLSearchParams(window.location.search).get('print') === '1') {
      setTimeout(() => window.print(), 300)
    }
  }, [form])

  const deleteMutation = useMutation({
    mutationFn: () => repairOrderService.delete(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repair-orders'] })
      navigate('/repair-orders')
    },
  })

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center text-muted">{t('common.loading')}</div>
  }

  if (!form) {
    return <div className="flex h-64 items-center justify-center text-muted">{t('common.noData')}</div>
  }

  return (
    <div className="space-y-6">

      {/* ── Action bar (hidden when printing) ── */}
      <div className="flex flex-wrap items-start justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/repair-orders')} className="btn-secondary shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="page-title text-lg sm:text-2xl">{form.repair_number}</h1>
            <p className="page-subtitle flex flex-wrap items-center gap-2">
              <StatusBadge status={form.status} />
              <span>{formatBsDate(form.date_bs)}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.status === 'draft' && (
            <button onClick={() => navigate(`/repair-orders/${id}/edit`)} className="btn-primary gap-2">
              <Edit className="h-4 w-4" />
              <span className="hidden sm:inline">{t('common.edit')}</span>
            </button>
          )}
          <button onClick={() => setShowDelete(true)} className="btn-secondary gap-2 text-red-600">
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">{t('common.delete')}</span>
          </button>
          <button onClick={() => window.print()} className="btn-secondary gap-2">
            <Printer className="h-4 w-4" />
            <span className="hidden sm:inline">{t('repairOrder.print')}</span>
          </button>
          <button onClick={() => repairOrderService.downloadPdf(Number(id))} className="btn-secondary gap-2">
            <FileDown className="h-4 w-4" />
            <span className="hidden sm:inline">{t('repairOrder.downloadPdf')}</span>
          </button>
        </div>
      </div>

      {/* ── Pixel-perfect paper form (visible on screen + in print) ── */}
      <div className="overflow-x-auto print:overflow-visible">
        <RepairOrderPrintForm form={form} />
      </div>

      {/* ── Sidebar details (hidden when printing) ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 print:hidden">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">{t('repairOrder.equipmentName')}</h2>
            </div>
            <div className="card-body">
              <p className="text-lg font-semibold">{form.equipment_name}</p>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">{t('repairOrder.problemDescription')}</h2>
            </div>
            <div className="card-body">
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{form.problem_description}</p>
            </div>
          </div>
          {form.remarks && (
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">{t('repairOrder.remarks')}</h2>
              </div>
              <div className="card-body">
                <p className="text-sm text-gray-600">{form.remarks}</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">Details</h2>
            </div>
            <div className="card-body space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">{t('repairOrder.repairNumber')}</span>
                <span className="font-medium">{form.repair_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('repairOrder.date')}</span>
                <span className="font-medium">{formatBsDate(form.date_bs)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('materialRequest.applicant')}</span>
                <span className="font-medium">{form.user?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('repairOrder.department')}</span>
                <span className="font-medium">{form.department?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('repairOrder.estimatedCost')}</span>
                <span className="font-medium">
                  {form.estimated_cost ? `Rs. ${form.estimated_cost}` : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('repairOrder.approvedCost')}</span>
                <span className="font-medium">
                  {form.approved_cost ? `Rs. ${form.approved_cost}` : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">{t('common.status')}</span>
                <StatusBadge status={form.status} />
              </div>
            </div>
          </div>

          {form.approvals && form.approvals.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Approvals</h2>
              </div>
              <div className="card-body space-y-3">
                {form.approvals.map((approval: Approval) => (
                  <div key={approval.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{approval.user?.name}</span>
                      <StatusBadge status={approval.status} />
                    </div>
                    <p className="text-xs text-muted">{approval.role}</p>
                    {approval.remarks && (
                      <p className="mt-1 text-gray-600">{approval.remarks}</p>
                    )}
                    <p className="mt-1 text-xs text-muted">{approval.date_bs}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Delete confirmation modal ── */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 print:hidden">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Repair Order</h3>
            <p className="text-sm text-muted mb-6">
              Are you sure you want to delete {form.repair_number}? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDelete(false)} className="btn-secondary">
                {t('common.cancel')}
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="btn-primary bg-red-600 hover:bg-red-700"
              >
                {deleteMutation.isPending ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
