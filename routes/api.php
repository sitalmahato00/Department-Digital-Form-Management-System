<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\DepartmentController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\Forms\ApprovalController;
use App\Http\Controllers\Api\Forms\DashboardController;
use App\Http\Controllers\Api\Forms\MaterialRequestController;
use App\Http\Controllers\Api\Forms\RepairOrderController;
use App\Http\Controllers\Api\Forms\ReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::match(['put', 'post'], '/user/profile', [AuthController::class, 'updateProfile']);
    Route::post('/user/change-password', [AuthController::class, 'changePassword']);
    Route::post('/user/toggle-2fa', [AuthController::class, 'toggle2FA']);

    Route::prefix('forms')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::prefix('material-requests')->group(function () {
            Route::get('/', [MaterialRequestController::class, 'index']);
            Route::post('/', [MaterialRequestController::class, 'store']);
            Route::get('/{id}', [MaterialRequestController::class, 'show']);
            Route::put('/{id}', [MaterialRequestController::class, 'update']);
            Route::delete('/{id}', [MaterialRequestController::class, 'destroy']);
            Route::post('/{id}/submit', [MaterialRequestController::class, 'submit']);
            Route::post('/{id}/duplicate', [MaterialRequestController::class, 'duplicate']);
            Route::get('/{id}/pdf', [MaterialRequestController::class, 'pdf']);
        });

        Route::prefix('repair-orders')->group(function () {
            Route::get('/', [RepairOrderController::class, 'index']);
            Route::post('/', [RepairOrderController::class, 'store']);
            Route::get('/{id}', [RepairOrderController::class, 'show']);
            Route::put('/{id}', [RepairOrderController::class, 'update']);
            Route::delete('/{id}', [RepairOrderController::class, 'destroy']);
            Route::post('/{id}/submit', [RepairOrderController::class, 'submit']);
            Route::get('/{id}/pdf', [RepairOrderController::class, 'pdf']);
        });

        Route::prefix('approvals')->group(function () {
            Route::get('/pending', [ApprovalController::class, 'pending']);
            Route::get('/history', [ApprovalController::class, 'history']);
            Route::post('/{type}/{id}/recommend', [ApprovalController::class, 'recommend']);
            Route::post('/{type}/{id}/approve', [ApprovalController::class, 'approve']);
            Route::post('/{type}/{id}/reject', [ApprovalController::class, 'reject']);
        });

        Route::prefix('reports')->group(function () {
            Route::get('/', [ReportController::class, 'index']);
            Route::get('/pdf', [ReportController::class, 'pdf']);
            Route::get('/excel', [ReportController::class, 'excel']);
        });
    });

    Route::get('/departments', function () {
        return response()->json([
            'success' => true,
            'data' => \App\Models\Department::where('is_active', true)->get()
        ]);
    });

    Route::prefix('admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::get('/departments', [DepartmentController::class, 'index']);
    });

    Route::get('/settings', [SettingController::class, 'index']);
});
