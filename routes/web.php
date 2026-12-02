<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/admin/dashboard');

require __DIR__.'/admin.php';

