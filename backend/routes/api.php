<?php

use App\Http\Controllers\AutenticacionControlador;
use App\Http\Controllers\TareaControlador;
use App\Http\Middleware\AutenticacionJwtMiddleware;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/autenticacion/registro', [AutenticacionControlador::class, 'registro']);
    Route::post('/autenticacion/inicio-sesion', [AutenticacionControlador::class, 'inicioSesion']);

    Route::middleware(AutenticacionJwtMiddleware::class)->group(function () {
        Route::get('/tareas', [TareaControlador::class, 'listar']);
        Route::post('/tareas', [TareaControlador::class, 'crear']);
        Route::put('/tareas/{uuid}', [TareaControlador::class, 'editar']);
        Route::delete('/tareas/{uuid}', [TareaControlador::class, 'eliminar']);
    });
});
