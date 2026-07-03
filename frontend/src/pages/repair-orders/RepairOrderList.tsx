import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Printer, Trash2, Edit } from 'lucide-react'
import { repairOrderService } from '@/services/repair-order.service'
import { DataTable } from '@/components/ui/DataTable'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { t } from '@/i18n'
import { formatBsDate } from '@/lib/utils'
import type { RepairOrder } from '@/types'

export function RepairOrderList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['repair-orders', page, search],
    queryFn: () => repairOrderService.getAll({ page: String(page), search }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => repairOrderService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repair-orders'] })
      setDeleteId(null)
    },
  })

  const columns = [
    { key: 'repair_number', header: t('repairOrder.repairNumber'), render: (item: RepairOrder) => (
      <span className="font-medium">{item.repair_number}</span>
    )},
    { key: 'equipment_name', header: t('repairOrder.equipmentName') },
    { key: 'department', header: t('repairOrder.department'), render: (item: RepairOrder) => item.department?.name },
    { key: 'date_bs', header: t('repairOrder.date'), render: (item: RepairOrder) => formatBsDate(item.date_bs) },
    { key: 'status', header: t('common.status'), render: (item: RepairOrder) => <StatusBadge status={item.status} /> },
    { key: 'estimated_cost', header: t('repairOrder.estimatedCost'), render: (item: RepairOrder) => item.estimated_cost ? `Rs. ${item.estimated_cost}` : '-' },
    { key: 'actions', header: t('common.actions'), render: (item: RepairOrder) => (
      <div className="flex gap-1">
        <button onClick={(e) => { e.stopPropagation(); navigate(`/repair-orders/${item.id}`) }}
          className="btn-secondary px-2 py-1 text-xs">{t('common.view')}</button>
        <button onClick={(e) => { e.stopPropagation(); navigate(`/repair-orders/${item.id}/edit`) }}
          className="btn-secondary px-2 py-1 text-xs"><Edit className="h-3 w-3" /></button>
        <button onClick={(e) => { e.stopPropagation(); navigate(`/repair-orders/${item.id}?print=1`) }}
          className="btn-secondary px-2 py-1 text-xs"><Printer className="h-3 w-3" /></button>
        <button onClick={(e) => { e.stopPropagation(); setDeleteId(item.id) }}
          className="btn-secondary px-2 py-1 text-xs text-red-600"><Trash2 className="h-3 w-3" /></button>
      </div>
    )},
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">{t('repairOrder.title')}</h1>
          <p className="page-subtitle">{t('app.subtitle')}</p>
        </div>
        <button
          onClick={() => navigate('/repair-orders/create')}
          className="btn-primary gap-2 shrink-0"
        >
          <Plus className="h-4 w-4" />
          {t('repairOrder.create')}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        onRowClick={(item: RepairOrder) => navigate(`/repair-orders/${item.id}`)}
        currentPage={data?.current_page}
        lastPage={data?.last_page}
        onPageChange={setPage}
        onSearch={setSearch}
      />

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Repair Order</h3>
            <p className="text-sm text-muted mb-6">Are you sure you want to delete this repair order? This action cannot be undone.</p>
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
