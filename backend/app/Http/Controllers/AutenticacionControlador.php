<?php

namespace App\Http\Controllers;

use App\Application\Commands\RegistrarUsuario\RegistrarUsuarioCommand;
use App\Application\Commands\RegistrarUsuario\RegistrarUsuarioHandler;
use App\Application\Queries\IniciarSesion\IniciarSesionQuery;
use App\Application\Queries\IniciarSesion\IniciarSesionHandler;
use App\Http\Requests\InicioSesionRequest;
use App\Http\Requests\RegistroUsuarioRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AutenticacionControlador
{
    public function registro(RegistroUsuarioRequest $request, RegistrarUsuarioHandler $handler): JsonResponse
    {
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $comando = new RegistrarUsuarioCommand(
            $request->input('nombre'),
            $request->input('correo'),
            $request->input('contrasena'),
            $idSeguimiento
        );

        $resultado = $handler->manejar($comando);

        return response()->json([
            'exito' => true,
            'mensaje' => 'Usuario registrado exitosamente.',
            'datos' => [
                'usuario' => [
                    'uuid' => $resultado['usuario']->obtenerUuid(),
                    'nombre' => $resultado['usuario']->obtenerNombre(),
                    'correo' => $resultado['usuario']->obtenerCorreo(),
                ],
                'token' => $resultado['token'],
            ],
            'idSeguimiento' => $idSeguimiento,
        ], 201);
    }

    public function inicioSesion(InicioSesionRequest $request, IniciarSesionHandler $handler): JsonResponse
    {
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $consulta = new IniciarSesionQuery(
            $request->input('correo'),
            $request->input('contrasena'),
            $idSeguimiento
        );

        $resultado = $handler->manejar($consulta);

        return response()->json([
            'exito' => true,
            'mensaje' => 'Inicio de sesion exitoso.',
            'datos' => [
                'usuario' => [
                    'uuid' => $resultado['usuario']->obtenerUuid(),
                    'nombre' => $resultado['usuario']->obtenerNombre(),
                    'correo' => $resultado['usuario']->obtenerCorreo(),
                ],
                'token' => $resultado['token'],
            ],
            'idSeguimiento' => $idSeguimiento,
        ], 200);
    }
}
