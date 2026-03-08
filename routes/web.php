<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Auth\GoogleController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

// 인증 필요 없는 라우트
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegisterForm'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
    Route::get('/auth/google', [GoogleController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleController::class, 'callback'])->name('auth.google.callback');
});

// 인증 필요한 라우트
Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/', [\App\Http\Controllers\ProjectController::class, 'index'])->name('dashboard');
    Route::post('/workspaces/switch', [\App\Http\Controllers\WorkspaceController::class, 'switch'])->name('workspaces.switch');
    Route::resource('workspaces', \App\Http\Controllers\WorkspaceController::class)->only(['index', 'store', 'show', 'update', 'destroy']);
    Route::post('/workspaces/{workspace}/invite', [\App\Http\Controllers\WorkspaceController::class, 'invite'])->name('workspaces.invite');
    Route::get('/invitations/accept/{token}', [\App\Http\Controllers\WorkspaceController::class, 'acceptInvitation'])->name('invitations.accept');
    Route::post('/projects', [\App\Http\Controllers\ProjectController::class, 'store'])->name('projects.store');
    Route::get('/editor/{project}', [\App\Http\Controllers\ProjectController::class, 'show'])->name('editor');
    Route::patch('/projects/{project}', [\App\Http\Controllers\ProjectController::class, 'update'])->name('projects.update');
    Route::delete('/projects/{project}', [\App\Http\Controllers\ProjectController::class, 'destroy'])->name('projects.destroy');
    Route::post('/projects/{project}/clone', [\App\Http\Controllers\ProjectController::class, 'clone'])->name('projects.clone');
    Route::post('/projects/{project}/exports', [\App\Http\Controllers\ExportController::class, 'store'])->name('exports.store');
    Route::get('/settings', [PageController::class, 'settings'])->name('settings');

    // 에셋 (Mission 3-4)
    Route::get('/assets', [\App\Http\Controllers\AssetController::class, 'index'])->name('assets.index');
    Route::post('/assets', [\App\Http\Controllers\AssetController::class, 'store'])->name('assets.store');
    Route::delete('/assets/{asset}', [\App\Http\Controllers\AssetController::class, 'destroy'])->name('assets.destroy');
});
