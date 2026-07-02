<?php

use Illuminate\Support\Facades\Route;

Route::get('/{any?}', function () {
    $indexPath = public_path('build/index.html');

    if (! file_exists($indexPath)) {
        abort(404);
    }

    return response()->file($indexPath);
})->where('any', '.*');
