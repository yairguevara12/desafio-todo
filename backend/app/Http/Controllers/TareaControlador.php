<?php

namespace App\Http\Controllers;

use App\Application\Commands\CrearTarea\CrearTareaCommand;
use App\Application\Commands\CrearTarea\CrearTareaHandler;
use App\Application\Commands\EditarTarea\EditarTareaCommand;
use App\Application\Commands\EditarTarea\EditarTareaHandler;
use App\Application\Commands\EliminarTarea\EliminarTareaCommand;
use App\Application\Commands\EliminarTarea\EliminarTareaHandler;
use App\Application\Queries\ListarTareas\ListarTareasQuery;
use App\Application\Queries\ListarTareas\ListarTareasHandler;
use App\Domain\Entities\Usuario;
use App\Http\Requests\CrearTareaRequest;
use App\Http\Requests\EditarTareaRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TareaControlador
{
    public function listar(Request $request, ListarTareasHandler $handler): JsonResponse
    {
        $usuario = $this->obtenerUsuarioAutenticado($request);
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $consulta = new ListarTareasQuery($usuario->obtenerId(), $idSeguimiento);
        $tareas = $handler->manejar($consulta);

        $datos = array_map(fn ($tarea) => $tarea->aArreglo(), $tareas);

        return response()->json([
            'exito' => true,
            'mensaje' => 'Lista de tareas obtenida exitosamente.',
            'datos' => [
                'tareas' => $datos,
            ],
            'idSeguimiento' => $idSeguimiento,
        ], 200);
    }

    public function crear(CrearTareaRequest $request, CrearTareaHandler $handler): JsonResponse
    {
        $usuario = $this->obtenerUsuarioAutenticado($request);
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $comando = new CrearTareaCommand(
            $request->input('uuid'),
            $usuario->obtenerId(),
            $request->input('titulo'),
            $request->input('descripcion'),
            (bool) $request->input('completada', false),
            $idSeguimiento
        );

        $tarea = $handler->manejar($comando);

        return response()->json([
            'exito' => true,
            'mensaje' => 'Tarea procesada exitosamente.',
            'datos' => [
                'tarea' => $tarea->aArreglo(),
            ],
            'idSeguimiento' => $idSeguimiento,
        ], 201);
    }

    public function editar(EditarTareaRequest $request, string $uuid, EditarTareaHandler $handler): JsonResponse
    {
        $usuario = $this->obtenerUsuarioAutenticado($request);
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $comando = new EditarTareaCommand(
            $uuid,
            $usuario->obtenerId(),
            $request->input('titulo'),
            $request->input('descripcion'),
            (bool) $request->input('completada'),
            $idSeguimiento
        );

        $tarea = $handler->manejar($comando);

        return response()->json([
            'exito' => true,
            'mensaje' => 'Tarea actualizada exitosamente.',
            'datos' => [
                'tarea' => $tarea->aArreglo(),
            ],
            'idSeguimiento' => $idSeguimiento,
        ], 200);
    }

    public function eliminar(Request $request, string $uuid, EliminarTareaHandler $handler): JsonResponse
    {
        $usuario = $this->obtenerUsuarioAutenticado($request);
        $idSeguimiento = (string) $request->header('X-Tracking-Id', Str::uuid()->toString());

        $comando = new EliminarTareaCommand(
            $uuid,
            $usuario->obtenerId(),
            $idSeguimiento
        );

        $handler->manejar($comando);

        return response()->json(null, 204);
    }

    private function obtenerUsuarioAutenticado(Request $request): Usuario
    {
        /** @var Usuario $usuario */
        $usuario = $request->attributes->get('usuario_autenticado');
        return $usuario;
    }
}
