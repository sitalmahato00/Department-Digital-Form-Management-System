<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('form_sequences', function (Blueprint $table) {
            $table->string('prefix', 30)->primary();
            $table->bigInteger('next_number')->unsigned()->default(1);
            $table->timestamps();
        });

        // Seed current sequences from existing data
        $currentYear = bsDate(now(), 'Y');
        $maxMR = DB::table('material_requests')
            ->where('request_number', 'like', "MR-{$currentYear}-%")
            ->orderBy('request_number', 'desc')
            ->value('request_number');
        if ($maxMR) {
            $num = (int) substr($maxMR, -4);
            DB::table('form_sequences')->insert([
                'prefix' => "MR-{$currentYear}",
                'next_number' => $num + 1,
            ]);
        } else {
            DB::table('form_sequences')->insert([
                'prefix' => "MR-{$currentYear}",
                'next_number' => 1,
            ]);
        }

        $maxRO = DB::table('repair_orders')
            ->where('repair_number', 'like', "RO-{$currentYear}-%")
            ->orderBy('repair_number', 'desc')
            ->value('repair_number');
        if ($maxRO) {
            $num = (int) substr($maxRO, -4);
            DB::table('form_sequences')->insert([
                'prefix' => "RO-{$currentYear}",
                'next_number' => $num + 1,
            ]);
        } else {
            DB::table('form_sequences')->insert([
                'prefix' => "RO-{$currentYear}",
                'next_number' => 1,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('form_sequences');
    }
};
