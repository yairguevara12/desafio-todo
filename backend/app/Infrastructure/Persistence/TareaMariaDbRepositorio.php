<?php

namespace App\Infrastructure\Persistence;

use App\Domain\Entities\Tarea;
use App\Domain\Repositories\TareaRepositorioInterface;
use Illuminate\Support\Facades\DB;

class TareaMariaDbRepositorio implements TareaRepositorioInterface
{
    public function guardar(Tarea $tarea): Tarea
    {
        DB::insert(
            'INSERT INTO tareas (uuid, usuario_id, titulo, descripcion, completada, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
            [
                $tarea->obtenerUuid(),
                $tarea->obtenerUsuarioId(),
                $tarea->obtenerTitulo(),
                $tarea->obtenerDescripcion(),
                $tarea->estaCompletada() ? 1 : 0,
            ]
        );

        return $this->buscarPorUuid($tarea->obtenerUuid());
    }

    public function buscarPorUuid(string $uuid): ?Tarea
    {
        $registro = DB::selectOne(
            'SELECT id, uuid, usuario_id, titulo, descripcion, completada, creado_en, actualizado_en FROM tareas WHERE uuid = ?',
            [$uuid]
        );

        if (!$registro) {
            return null;
        }

        return $this->mapearATarea($registro);
    }

    public function buscarPorUuidYUsuarioId(string $uuid, int $usuarioId): ?Tarea
    {
        $registro = DB::selectOne(
            'SELECT id, uuid, usuario_id, titulo, descripcion, completada, creado_en, actualizado_en FROM tareas WHERE uuid = ? AND usuario_id = ?',
            [$uuid, $usuarioId]
        );

        if (!$registro) {
            return null;
        }

        return $this->mapearATarea($registro);
    }

    public function listarPorUsuarioId(int $usuarioId): array
    {
        $registros = DB::select(
            'SELECT id, uuid, usuario_id, titulo, descripcion, completada, creado_en, actualizado_en FROM tareas WHERE usuario_id = ? ORDER BY creado_en DESC',
            [$usuarioId]
        );

        $tareas = [];
        foreach ($registros as $registro) {
            $tareas[] = $this->mapearATarea($registro);
        }

        return $tareas;
    }

    public function actualizar(Tarea $tarea): Tarea
    {
        DB::update(
            'UPDATE tareas SET titulo = ?, descripcion = ?, completada = ?, actualizado_en = NOW() WHERE uuid = ? AND usuario_id = ?',
            [
                $tarea->obtenerTitulo(),
                $tarea->obtenerDescripcion(),
                $tarea->estaCompletada() ? 1 : 0,
                $tarea->obtenerUuid(),
                $tarea->obtenerUsuarioId(),
            ]
        );

        return $this->buscarPorUuidYUsuarioId($tarea->obtenerUuid(), $tarea->obtenerUsuarioId());
    }

    public function eliminar(string $uuid, int $usuarioId): bool
    {
        $filasAfectadas = DB::delete(
            'DELETE FROM tareas WHERE uuid = ? AND usuario_id = ?',
            [$uuid, $usuarioId]
        );

        return $filasAfectadas > 0;
    }

    private function mapearATarea(object $registro): Tarea
    {
        return new Tarea(
            (int) $registro->id,
            (string) $registro->uuid,
            (int) $registro->usuario_id,
            (string) $registro->titulo,
            $registro->descripcion !== null ? (string) $registro->descripcion : null,
            (bool) $registro->completada,
            (string) $registro->creado_en,
            (string) $registro->actualizado_en
        );
    }
}
