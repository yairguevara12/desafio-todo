<?php

namespace App\Http\Middleware;

use App\Domain\Repositories\UsuarioRepositorioInterface;
use App\Domain\Services\TokenServiceInterface;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AutenticacionJwtMiddleware
{
    private TokenServiceInterface $tokenService;
    private UsuarioRepositorioInterface $usuarioRepositorio;

    public function __construct(
        TokenServiceInterface $tokenService,
        UsuarioRepositorioInterface $usuarioRepositorio
    ) {
        $this->tokenService = $tokenService;
        $this->usuarioRepositorio = $usuarioRepositorio;
    }

    public function handle(Request $request, Closure $next): Response
    {
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());
        $encabezadoAutorizacion = $request->header('Authorization');

        if (!$encabezadoAutorizacion || !str_starts_with($encabezadoAutorizacion, 'Bearer ')) {
            return response()->json([
                'exito' => false,
                'codigo' => 'NO_AUTORIZADO',
                'mensaje' => 'Se requiere un token de autenticacion valido.',
                'errores' => null,
                'idSeguimiento' => $idSeguimiento,
            ], 401);
        }

        $token = substr($encabezadoAutorizacion, 7);
        $payload = $this->tokenService->validarToken($token);

        if (!$payload || !isset($payload['sub'])) {
            return response()->json([
                'exito' => false,
                'codigo' => 'NO_AUTORIZADO',
                'mensaje' => 'Token de autenticacion invalido o expirado.',
                'errores' => null,
                'idSeguimiento' => $idSeguimiento,
            ], 401);
        }

        $usuario = $this->usuarioRepositorio->buscarPorUuid((string) $payload['sub']);

        if (!$usuario) {
            return response()->json([
                'exito' => false,
                'codigo' => 'NO_AUTORIZADO',
                'mensaje' => 'Usuario no encontrado.',
                'errores' => null,
                'idSeguimiento' => $idSeguimiento,
            ], 401);
        }

        $request->attributes->set('usuario_autenticado', $usuario);

        return $next($request);
    }
}
