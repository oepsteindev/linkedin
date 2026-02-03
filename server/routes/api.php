<?php

use App\Http\Controllers\ReportController;
use App\Http\Middleware\AdminAuth;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/reports', [ReportController::class, 'store']);
Route::get('/reports', [ReportController::class, 'index']);

// Admin routes (require admin key)
Route::middleware([AdminAuth::class])->group(function () {
    Route::patch('/reports/{id}/status', [ReportController::class, 'updateStatus']);
    Route::delete('/reports/{id}', [ReportController::class, 'destroy']);
});
