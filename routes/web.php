<?php

use Illuminate\Support\Facades\Route;

// Serve the React SPA for all non-API routes.
// The SPA's own router (react-router-dom) handles /login, /dashboard, etc.
Route::get('/{any?}', function () {
    $indexPath = public_path('index.html');

    if (file_exists($indexPath)) {
        return response()->file($indexPath);
    }

    // Fallback: show a simple redirect hint if the frontend hasn't been built yet
    return response('Frontend not built. Run: cd frontend && npm run build', 503);
})->where('any', '.*');
