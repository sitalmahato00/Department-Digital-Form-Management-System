<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_active')->default(true)->after('email');
            $table->string('phone')->nullable()->after('is_active');
            $table->string('address')->nullable()->after('phone');
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete()->after('address');
            $table->string('signature')->nullable()->after('department_id');
            $table->string('designation')->nullable()->after('signature');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_active', 'department_id', 'signature', 'designation']);
        });
    }
};
