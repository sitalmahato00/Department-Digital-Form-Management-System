<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('deployed');
});

Route::get('/{any}', function () {
    return view('deployed');
})->where('any', '.*');
