<?php

namespace App\Domain\Repositories;

use App\Domain\Entities\Tarea;

interface TareaRepositorioInterface
{
    public function guardar(Tarea $tarea): Tarea;
    public function buscarPorUuid(string $uuid): ?Tarea;
    public function buscarPorUuidYUsuarioId(string $uuid, int $usuarioId): ?Tarea;
    public function listarPorUsuarioId(int $usuarioId): array;
    public function actualizar(Tarea $tarea): Tarea;
    public function eliminar(string $uuid, int $usuarioId): bool;
}
