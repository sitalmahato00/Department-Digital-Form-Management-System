<?php

namespace App\Services\Forms;

use App\Models\RepairOrder;
use App\Models\AuditLog;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

class RepairOrderService
{
    public function getAll(array $filters = [])
    {
        $query = RepairOrder::with(['user', 'department', 'items', 'approvals.user'])
            ->orderBy('updated_at', 'desc');

        if (!empty($filters['search'])) $query->search($filters['search']);
        if (!empty($filters['status'])) $query->byStatus($filters['status']);
        if (!empty($filters['department_id'])) $query->byDepartment($filters['department_id']);
        if (!empty($filters['user_id'])) $query->where('user_id', $filters['user_id']);

        return $query->paginate($filters['per_page'] ?? 15);
    }

    public function findById(int $id): RepairOrder
    {
        return RepairOrder::with(['user', 'department', 'items', 'approvals.user'])->findOrFail($id);
    }

    public function create(array $data): RepairOrder
    {
        $maxAttempts = 3;
        $attempt = 0;
        while ($attempt < $maxAttempts) {
            try {
                return DB::transaction(function () use ($data) {
                    $repairNumber = RepairOrder::generateRepairNumber();
                    $order = RepairOrder::create([
                        'repair_number' => $repairNumber,
                        'date_bs' => $data['date_bs'],
                        'user_id' => auth()->id(),
                        'department_id' => $data['department_id'],
                        'equipment_name' => $data['equipment_name'],
                        'shree' => $data['shree'] ?? null,
                        'problem_description' => $data['items'][0]['problem_description'] ?? ($data['problem_description'] ?? ''),
                        'estimated_cost' => $data['items'][0]['estimated_cost'] ?? ($data['estimated_cost'] ?? null),
                        'status' => $data['status'] ?? 'draft',
                        'remarks' => $data['remarks'] ?? null,
                        'presenter_name' => $data['presenter_name'] ?? null,
                        'recommender_name' => $data['recommender_name'] ?? null,
                        'approver_name' => $data['approver_name'] ?? null,
                    ]);

                    if (!empty($data['items'])) {
                        foreach ($data['items'] as $item) {
                            $order->items()->create([
                                'problem_description' => $item['problem_description'] ?? '',
                                'estimated_cost' => $item['estimated_cost'] ?? null,
                                'approved_cost' => $item['approved_cost'] ?? null,
                            ]);
                        }
                    }

                    AuditLog::log('repair_order_created', $order);
                    return $order->load(['user', 'department', 'items', 'approvals.user']);
                });
            } catch (QueryException $e) {
                $attempt++;
                if ($attempt >= $maxAttempts || !str_contains($e->getMessage(), '1062')) {
                    throw $e;
                }
            }
        }
    }

    public function update(int $id, array $data): RepairOrder
    {
        return DB::transaction(function () use ($id, $data) {
            $order = $this->findById($id);
            $order->update([
                'date_bs' => $data['date_bs'] ?? $order->date_bs,
                'department_id' => $data['department_id'] ?? $order->department_id,
                'equipment_name' => $data['equipment_name'] ?? $order->equipment_name,
                'shree' => $data['shree'] ?? $order->shree,
                'problem_description' => $data['items'][0]['problem_description'] ?? ($data['problem_description'] ?? $order->problem_description),
                'estimated_cost' => $data['items'][0]['estimated_cost'] ?? ($data['estimated_cost'] ?? $order->estimated_cost),
                'status' => $data['status'] ?? $order->status,
                'remarks' => $data['remarks'] ?? $order->remarks,
                'presenter_name' => $data['presenter_name'] ?? $order->presenter_name,
                'recommender_name' => $data['recommender_name'] ?? $order->recommender_name,
                'approver_name' => $data['approver_name'] ?? $order->approver_name,
            ]);

                    if (isset($data['items'])) {
                        $order->items()->delete();
                        foreach ($data['items'] as $item) {
                            $order->items()->create([
                                'problem_description' => $item['problem_description'] ?? '',
                                'estimated_cost' => $item['estimated_cost'] ?? null,
                                'approved_cost' => $item['approved_cost'] ?? null,
                            ]);
                        }
                    }

            AuditLog::log('repair_order_updated', $order);
            return $order->load(['user', 'department', 'items', 'approvals.user']);
        });
    }

    public function delete(int $id): void
    {
        $order = $this->findById($id);
        $order->delete();
        AuditLog::log('repair_order_deleted', $order);
    }

    public function submit(int $id): RepairOrder
    {
        return DB::transaction(function () use ($id) {
            $order = $this->findById($id);
            $order->update(['status' => 'submitted']);
            AuditLog::log('repair_order_submitted', $order);
            return $order->load(['user', 'department', 'items', 'approvals.user']);
        });
    }
}

