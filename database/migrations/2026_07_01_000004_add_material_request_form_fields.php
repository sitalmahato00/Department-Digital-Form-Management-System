<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('material_requests', function (Blueprint $table) {
            $table->string('shree')->nullable()->after('request_number');
            $table->string('form_no')->nullable()->after('shree');
            $table->string('bhag_no')->nullable()->after('form_no');
            $table->string('fiscal_year')->nullable()->after('bhag_no');
            $table->string('jensi')->nullable()->after('fiscal_year');
            $table->string('khata_pana_no')->nullable()->after('jensi');
            $table->string('bhag_naam')->nullable()->after('khata_pana_no');
            $table->string('bhag_miti')->nullable()->after('bhag_naam');
            $table->text('bhag_prayojan')->nullable()->after('bhag_miti');
            $table->string('sif_naam')->nullable()->after('bhag_prayojan');
            $table->string('sif_miti')->nullable()->after('sif_naam');
            $table->string('aadesh_miti')->nullable()->after('sif_miti');
            $table->string('mal_miti')->nullable()->after('aadesh_miti');
            $table->string('jilli_miti')->nullable()->after('mal_miti');
            $table->boolean('cb_k')->default(false)->after('jilli_miti');
            $table->boolean('cb_kh')->default(false)->after('cb_k');
        });

        Schema::table('material_request_items', function (Blueprint $table) {
            $table->string('category')->nullable()->after('item_name');
        });
    }

    public function down(): void
    {
        Schema::table('material_requests', function (Blueprint $table) {
            $table->dropColumn([
                'shree', 'form_no', 'bhag_no', 'fiscal_year',
                'jensi', 'khata_pana_no',
                'bhag_naam', 'bhag_miti', 'bhag_prayojan',
                'sif_naam', 'sif_miti', 'aadesh_miti',
                'mal_miti', 'jilli_miti', 'cb_k', 'cb_kh',
            ]);
        });

        Schema::table('material_request_items', function (Blueprint $table) {
            $table->dropColumn('category');
        });
    }
};
