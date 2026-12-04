<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('admin')->group(function () {
    Route::redirect('/', '/admin/dashboard');

    Route::get('login', function () {
        return Inertia::render('Admin/Features/Auth/Login');
    })->name('admin.login.get');

    Route::get('dashboard', function () {
        return Inertia::render('Admin/Features/Dashboard/Index');
    })->name('admin.dashboard');

    Route::get('schools', function () {
        return Inertia::render('Admin/Features/Schools/Index');
    })->name('admin.schools');

    Route::get('schools/{id}', function (string $id) {
        return Inertia::render('Admin/Features/Schools/View', [
            'id' => $id,
        ]);
    })->name('admin.schools.view');

    Route::get('contracts', function () {
        return Inertia::render('Admin/Features/Contracts/Index');
    })->name('admin.contracts');

    Route::get('contracts/{id}/print', function (string $id) {
        return Inertia::render('Admin/Features/Contracts/Print', ['id' => $id]);
    })->name('admin.contracts.print');

    Route::get('contracts/{id}', function (string $id) {
        return Inertia::render('Admin/Features/Contracts/View', ['id' => $id]);
    })->name('admin.contracts.view');

    Route::get('users', function () {
        return Inertia::render('Admin/Features/Users/Index');
    })->name('admin.users');

    Route::get('modules', function () {
        return Inertia::render('Admin/Features/Modules/Index');
    })->name('admin.modules');

    Route::get('modules/{id}', function () {
        return Inertia::render('Admin/Features/Modules/View');
    })->name('admin.modules.view');

    Route::get('modules/{id}/add-package', function (string $id) {
        return Inertia::render('Admin/Features/Modules/AddPackage', [
            'id' => $id,
        ]);
    })->name('admin.modules.module.addPackage');

    Route::get('packages', function () {
        return Inertia::render('Admin/Features/Packages/Index');
    })->name('admin.packages');

    Route::get('packages/{id}/add-pricings', function (string $id) {
        return Inertia::render('Admin/Features/Packages/AddPricings', [
            'id' => $id,
        ]);
    })->name('admin.packages.addPricings');

    Route::get('packages/{id}', function (string $id) {
        return Inertia::render('Admin/Features/Packages/View', [
            'id' => $id,
        ]);
    })->name('admin.packages.view');

    Route::get('plans', function () {
        return Inertia::render('Admin/Features/Plans/Index');
    })->name('admin.plans');

    Route::get('invoices', function () {
        return Inertia::render('Admin/Features/Invoices/Index');
    })->name('admin.invoices');

    Route::get('invoices/{id}', function (string $id) {
        return Inertia::render('Admin/Features/Invoices/View', [
            'id' => $id,
        ]);
    })->name('admin.invoices.view');

    Route::get('invoices/{id}/edit', function (string $id) {
        return Inertia::render('Admin/Features/Invoices/Edit', [
            'id' => $id,
        ]);
    })->name('admin.invoices.invoice.edit');

    Route::get('invoices/{id}/statement', function (string $id) {
        return Inertia::render('Admin/Features/Invoices/Statement', [
            'id' => $id,
        ]);
    })->name('admin.invoices.statement.print');

    Route::get('invoices/{id}/print', function (string $id) {
        return Inertia::render('Admin/Features/Invoices/Print', [
            'id' => $id,
        ]);
    })->name('admin.invoices.invoice.print');

    Route::get('payments', function () {
        return Inertia::render('Admin/Features/Payments/Index');
    })->name('admin.payments');

    Route::get('payments/invoices/{invoiceId}/create', function (string $invoiceId) {
        return Inertia::render('Admin/Features/Payments/Create', ['invoiceId' => $invoiceId]);
    })->name('admin.payments.create');

    Route::get('payments/{id}/print', function (string $id) {
        return Inertia::render('Admin/Features/Payments/Print', ['id' => $id]);
    })->name('admin.payments.print');

    Route::get('payments/{id}', function (string $id) {
        return Inertia::render('Admin/Features/Payments/View', ['id' => $id]);
    })->name('admin.payments.view');

    Route::prefix('inventory')->group(function () {
        Route::get('/', function () {
            return Inertia::render('Admin/Features/Inventory/Index');
        })->name('admin.inventory');

        Route::get('categories', function () {
            return Inertia::render('Admin/Features/Inventory/Categories');
        })->name('admin.inventory.categories');

        Route::get('units', function () {
            return Inertia::render('Admin/Features/Inventory/Units');
        })->name('admin.inventory.units');

        Route::get('products', function () {
            return Inertia::render('Admin/Features/Inventory/Products');
        })->name('admin.inventory.products');

        Route::get('suppliers', function () {
            return Inertia::render('Admin/Features/Inventory/Suppliers');
        })->name('admin.inventory.suppliers');

        Route::get('purchasing', function () {
            return Inertia::render('Admin/Features/Inventory/Purchasing');
        })->name('admin.inventory.purchasing');

        Route::get('adjustments', function () {
            return Inertia::render('Admin/Features/Inventory/Adjustments');
        })->name('admin.inventory.adjustments');

        Route::prefix('reports')->group(function () {
            Route::get('sales', function () {
                return Inertia::render('Admin/Features/Inventory/SalesReport');
            })->name('admin.inventory.reports.sales');

            Route::get('purchase', function () {
                return Inertia::render('Admin/Features/Inventory/PurchaseReport');
            })->name('admin.inventory.reports.purchase');
        });
    });

    Route::get('profile', function () {
        return Inertia::render('Admin/Features/Profile/Index');
    })->name('admin.profile');
});
