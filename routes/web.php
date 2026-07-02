<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $indexPath = public_path('build/index.html');

    if (file_exists($indexPath)) {
        return response()->file($indexPath);
    }

    return view('deployed');
});

Route::get('/{any}', function () {
    $indexPath = public_path('build/index.html');

    if (file_exists($indexPath)) {
        return response()->file($indexPath);
    }

    return view('deployed');
})->where('any', '.*');
