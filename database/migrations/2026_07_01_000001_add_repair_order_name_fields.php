<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('repair_orders', function (Blueprint $table) {
            $table->string('presenter_name')->nullable();
            $table->string('recommender_name')->nullable();
            $table->string('approver_name')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('repair_orders', function (Blueprint $table) {
            $table->dropColumn(['presenter_name', 'recommender_name', 'approver_name']);
        });
    }
};
