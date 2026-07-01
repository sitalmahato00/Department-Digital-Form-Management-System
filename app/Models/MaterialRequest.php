<?php

namespace App\Models;

use App\Helpers\NepaliDateHelper;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;

class MaterialRequest extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'request_number', 'date_bs', 'date_ad', 'user_id',
        'department_id', 'status', 'remarks',
        'shree', 'form_no', 'bhag_no', 'fiscal_year',
        'jensi', 'khata_pana_no',
        'bhag_naam', 'bhag_miti', 'bhag_prayojan',
        'sif_naam', 'sif_miti', 'aadesh_miti',
        'mal_miti', 'jilli_miti', 'cb_k', 'cb_kh',
    ];

    protected $casts = [
        'date_ad' => 'date',
        'cb_k' => 'boolean',
        'cb_kh' => 'boolean',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->date_ad) && !empty($model->date_bs)) {
                $model->date_ad = NepaliDateHelper::toAD($model->date_bs);
            }
            if (empty($model->status)) {
                $model->status = 'draft';
            }
        });
    }

    public static function generateRequestNumber(): string
    {
        $prefix = 'MR-' . bsDate(now(), 'Y');
        $updated = DB::update(
            'UPDATE form_sequences SET next_number = LAST_INSERT_ID(next_number + 1), updated_at = NOW() WHERE prefix = ?',
            [$prefix]
        );
        if ($updated === 0) {
            DB::table('form_sequences')->insert([
                'prefix' => $prefix,
                'next_number' => 2,
            ]);
            $num = 1;
        } else {
            $num = (int) DB::selectOne('SELECT LAST_INSERT_ID() as id')->id;
        }
        return $prefix . '-' . str_pad((string) $num, 4, '0', STR_PAD_LEFT);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function items()
    {
        return $this->hasMany(MaterialRequestItem::class);
    }

    public function approvals()
    {
        return $this->morphMany(Approval::class, 'approvable');
    }

    public function scopeByDepartment($query, $departmentId)
    {
        return $query->where('department_id', $departmentId);
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('request_number', 'like', "%{$search}%")
              ->orWhere('remarks', 'like', "%{$search}%");
        });
    }
}
