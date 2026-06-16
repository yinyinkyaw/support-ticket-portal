<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Auth\MeController;
use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\OrganisationController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);
Route::post('/login', [SessionController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', MeController::class);
    Route::apiResource('/tickets', TicketController::class);
    Route::get('/organisations', [OrganisationController::class, 'index'])->can('view-organisations');
    Route::get('/agents', [UserController::class, 'index'])->can('view-agents');
    Route::post('/tickets/{ticket}/comment', [TicketController::class, 'addComment']);
    Route::post('/logout', [SessionController::class, 'destroy']);
});
