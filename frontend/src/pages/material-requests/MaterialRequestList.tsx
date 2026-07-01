import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Printer, FileDown, Copy, Trash2, FileText, ShoppingCart, X } from 'lucide-react'
import { materialRequestService } from '@/services/material-request.service'
import { DataTable } from '@/components/ui/DataTable'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { t } from '@/i18n'
import { formatBsDate } from '@/lib/utils'
import type { MaterialRequest } from '@/types'

export function MaterialRequestList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [showFormSelector, setShowFormSelector] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['material-requests', page, search],
    queryFn: () => materialRequestService.getAll({ page: String(page), search }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => materialRequestService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['material-requests'] })
      setDeleteId(null)
    },
  })

  const columns = [
    { key: 'request_number', header: t('materialRequest.requestNumber'), render: (item: MaterialRequest) => (
      <span className="font-medium">{item.request_number}</span>
    )},
    { key: 'user', header: t('materialRequest.applicant'), render: (item: MaterialRequest) => item.user?.name },
    { key: 'department', header: t('materialRequest.department'), render: (item: MaterialRequest) => item.department?.name },
    { key: 'date_bs', header: t('materialRequest.date'), render: (item: MaterialRequest) => formatBsDate(item.date_bs) },
    { key: 'status', header: t('common.status'), render: (item: MaterialRequest) => <StatusBadge status={item.status} /> },
    { key: 'actions', header: t('common.actions'), render: (item: MaterialRequest) => (
      <div className="flex gap-1">
        <button 
          onClick={(e) => { e.stopPropagation(); navigate(`/material-requests/${item.id}`) }}
          className="btn-secondary px-2 py-1 text-xs hover:text-blue-600 transition"
          title="View"
        >
          👁️
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); materialRequestService.downloadPdf(item.id) }}
          className="btn-secondary px-2 py-1 text-xs hover:text-green-600 transition"
          title="Download"
        >
          <FileDown className="h-3 w-3" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); materialRequestService.duplicate(item.id) }}
          className="btn-secondary px-2 py-1 text-xs hover:text-purple-600 transition"
          title="Duplicate"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); materialRequestService.printPdf(item.id) }}
          className="btn-secondary px-2 py-1 text-xs hover:text-orange-600 transition"
          title="Print"
        >
          <Printer className="h-3 w-3" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); setDeleteId(item.id) }}
          className="btn-secondary px-2 py-1 text-xs text-red-600 hover:text-red-800 transition"
          title="Delete"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    )},
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">{t('materialRequest.title')}</h1>
          <p className="page-subtitle">{t('app.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowFormSelector(true)}
          className="btn-primary gap-2 flex items-center"
        >
          <Plus className="h-5 w-5" />
          <span>नयाँ फारम</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        onRowClick={(item: MaterialRequest) => navigate(`/material-requests/${item.id}`)}
        currentPage={data?.current_page}
        lastPage={data?.last_page}
        onPageChange={setPage}
        onSearch={setSearch}
      />

      {/* Form Type Selector Modal */}
      {showFormSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">फारम प्रकार छान्नुहोस्</h3>
              <button
                onClick={() => setShowFormSelector(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-6">कुन प्रकारको फारम बनाउन चाहनुहुन्छ?</p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowFormSelector(false)
                  navigate('/material-requests/create')
                }}
                className="w-full text-left p-4 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition flex items-start gap-4"
              >
                <div className="text-blue-600 mt-1">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">भाग फारम</h4>
                  <p className="text-xs text-gray-600 mt-1">विस्तृत फारम - सामान, विशेषता र मात्रा सहित</p>
                </div>
              </button>
              <button
                onClick={() => {
                  setShowFormSelector(false)
                  navigate('/material-requests/order/create')
                }}
                className="w-full text-left p-4 border-2 border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition flex items-start gap-4"
              >
                <div className="text-green-600 mt-1">
                  <ShoppingCart className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">मगत आदेश</h4>
                  <p className="text-xs text-gray-600 mt-1">साधारण फारम - सामान विवरण र अनुमानित लागत सहित</p>
                </div>
              </button>
            </div>
            <div className="mt-6">
              <button
                onClick={() => setShowFormSelector(false)}
                className="w-full btn-secondary"
              >
                रद्द गर्नुहोस्
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Material Request</h3>
            <p className="text-sm text-muted mb-6">Are you sure you want to delete this material request? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteId(null)} className="btn-secondary">{t('common.cancel')}</button>
              <button onClick={() => deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending} className="btn-primary bg-red-600 hover:bg-red-700">
                {deleteMutation.isPending ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
