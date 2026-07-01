<?php

namespace App\Services\Forms;

use App\Models\MaterialRequest;
use App\Models\AuditLog;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

class MaterialRequestService
{
    private function extractFormFields(array $data): array
    {
        return [
            'shree' => $data['shree'] ?? null,
            'form_no' => $data['form_no'] ?? null,
            'bhag_no' => $data['bhag_no'] ?? null,
            'fiscal_year' => $data['fiscal_year'] ?? null,
            'jensi' => $data['jensi'] ?? null,
            'khata_pana_no' => $data['khata_pana_no'] ?? null,
            'bhag_naam' => $data['bhag_naam'] ?? null,
            'bhag_miti' => $data['bhag_miti'] ?? null,
            'bhag_prayojan' => $data['bhag_prayojan'] ?? null,
            'sif_naam' => $data['sif_naam'] ?? null,
            'sif_miti' => $data['sif_miti'] ?? null,
            'aadesh_miti' => $data['aadesh_miti'] ?? null,
            'mal_miti' => $data['mal_miti'] ?? null,
            'jilli_miti' => $data['jilli_miti'] ?? null,
            'cb_k' => $data['cb_k'] ?? false,
            'cb_kh' => $data['cb_kh'] ?? false,
        ];
    }

    public function getAll(array $filters = [])
    {
        $query = MaterialRequest::with(['user', 'department', 'items', 'approvals.user'])
            ->orderBy('updated_at', 'desc');

        if (!empty($filters['search'])) $query->search($filters['search']);
        if (!empty($filters['status'])) $query->byStatus($filters['status']);
        if (!empty($filters['department_id'])) $query->byDepartment($filters['department_id']);
        if (!empty($filters['user_id'])) $query->where('user_id', $filters['user_id']);

        return $query->paginate($filters['per_page'] ?? 15);
    }

    public function findById(int $id): MaterialRequest
    {
        return MaterialRequest::with(['user', 'department', 'items', 'approvals.user'])->findOrFail($id);
    }

    public function create(array $data): MaterialRequest
    {
        $maxAttempts = 3;
        $attempt = 0;
        while ($attempt < $maxAttempts) {
            try {
                return DB::transaction(function () use ($data) {
                    $requestNumber = MaterialRequest::generateRequestNumber();
                    $request = MaterialRequest::create(array_merge([
                        'request_number' => $requestNumber,
                        'date_bs' => $data['date_bs'],
                        'user_id' => auth()->id(),
                        'department_id' => $data['department_id'],
                        'status' => $data['status'] ?? 'draft',
                        'remarks' => $data['remarks'] ?? null,
                    ], $this->extractFormFields($data)));

                    foreach ($data['items'] as $item) {
                        $request->items()->create([
                            'item_name' => $item['item_name'],
                            'category' => $item['category'] ?? null,
                            'specification' => $item['specification'] ?? null,
                            'unit' => $item['unit'] ?? '',
                            'quantity' => $item['quantity'],
                            'remarks' => $item['remarks'] ?? null,
                        ]);
                    }

                    AuditLog::log('material_request_created', $request);
                    return $request->load(['user', 'department', 'items', 'approvals.user']);
                });
            } catch (QueryException $e) {
                $attempt++;
                if ($attempt >= $maxAttempts || !str_contains($e->getMessage(), '1062')) {
                    throw $e;
                }
            }
        }
    }

    public function update(int $id, array $data): MaterialRequest
    {
        return DB::transaction(function () use ($id, $data) {
            $request = $this->findById($id);
            $request->update(array_merge([
                'date_bs' => $data['date_bs'] ?? $request->date_bs,
                'department_id' => $data['department_id'] ?? $request->department_id,
                'status' => $data['status'] ?? $request->status,
                'remarks' => $data['remarks'] ?? $request->remarks,
            ], $this->extractFormFields($data)));

            if (isset($data['items'])) {
                $request->items()->delete();
                foreach ($data['items'] as $item) {
                    $request->items()->create([
                        'item_name' => $item['item_name'],
                        'category' => $item['category'] ?? null,
                        'specification' => $item['specification'] ?? null,
                        'unit' => $item['unit'] ?? '',
                        'quantity' => $item['quantity'],
                        'remarks' => $item['remarks'] ?? null,
                    ]);
                }
            }

            AuditLog::log('material_request_updated', $request);
            return $request->load(['user', 'department', 'items', 'approvals.user']);
        });
    }

    public function delete(int $id): void
    {
        $request = $this->findById($id);
        $request->delete();
        AuditLog::log('material_request_deleted', $request);
    }

    public function submit(int $id): MaterialRequest
    {
        return DB::transaction(function () use ($id) {
            $request = $this->findById($id);
            $request->update(['status' => 'submitted']);
            AuditLog::log('material_request_submitted', $request);
            return $request->load(['user', 'department', 'items', 'approvals.user']);
        });
    }

    public function duplicate(int $id): MaterialRequest
    {
        return DB::transaction(function () use ($id) {
            $original = $this->findById($id);
            $copy = MaterialRequest::create([
                'date_bs' => bsDate(now()),
                'user_id' => auth()->id(),
                'department_id' => $original->department_id,
                'status' => 'draft',
            ]);

            foreach ($original->items as $item) {
                $copy->items()->create($item->only(['item_name', 'category', 'specification', 'unit', 'quantity', 'remarks']));
            }

            AuditLog::log('material_request_duplicated', $copy);
            return $copy->load(['user', 'department', 'items']);
        });
    }
}
