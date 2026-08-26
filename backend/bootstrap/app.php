<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (Throwable $e, Request $request) {
            if ($request->is('api/*')) {
                $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());
                $codigoEstado = 500;
                $codigoError = 'ERROR_SERVIDOR';
                $mensaje = 'Ha ocurrido un error interno en el servidor.';

                if ($e instanceof InvalidArgumentException) {
                    $codigoEstado = 400;
                    $codigoError = 'SOLICITUD_INVALIDA';
                    $mensaje = $e->getMessage();
                } elseif ($e instanceof RuntimeException) {
                    $codigoEstado = $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 400;
                    if ($codigoEstado === 404) {
                        $codigoError = 'RECURSO_NO_ENCONTRADO';
                    } elseif ($codigoEstado === 409) {
                        $codigoError = 'CONFLICTO';
                    } else {
                        $codigoError = 'ERROR_PROCESAMIENTO';
                    }
                    $mensaje = $e->getMessage();
                } elseif ($e instanceof NotFoundHttpException) {
                    $codigoEstado = 404;
                    $codigoError = 'RECURSO_NO_ENCONTRADO';
                    $mensaje = 'Ruta o recurso no encontrado.';
                } elseif ($e instanceof MethodNotAllowedHttpException) {
                    $codigoEstado = 405;
                    $codigoError = 'METODO_NO_PERMITIDO';
                    $mensaje = 'Metodo HTTP no permitido para esta ruta.';
                }

                return response()->json([
                    'exito' => false,
                    'codigo' => $codigoError,
                    'mensaje' => $mensaje,
                    'errores' => null,
                    'idSeguimiento' => $idSeguimiento,
                ], $codigoEstado);
            }
        });
    })->create();
