<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RepairOrderItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'repair_order_id', 'problem_description',
        'estimated_cost', 'approved_cost',
    ];

    protected $casts = [
        'estimated_cost' => 'decimal:2',
        'approved_cost' => 'decimal:2',
    ];

    public function repairOrder()
    {
        return $this->belongsTo(RepairOrder::class);
    }
}
