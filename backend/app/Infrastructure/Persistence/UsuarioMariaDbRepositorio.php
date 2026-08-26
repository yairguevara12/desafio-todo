<?php

namespace App\Infrastructure\Persistence;

use App\Domain\Entities\Usuario;
use App\Domain\Repositories\UsuarioRepositorioInterface;
use Illuminate\Support\Facades\DB;

class UsuarioMariaDbRepositorio implements UsuarioRepositorioInterface
{
    public function guardar(Usuario $usuario): Usuario
    {
        DB::insert(
            'INSERT INTO usuarios (uuid, nombre, correo, contrasena_hash, creado_en, actualizado_en) VALUES (?, ?, ?, ?, NOW(), NOW())',
            [
                $usuario->obtenerUuid(),
                $usuario->obtenerNombre(),
                $usuario->obtenerCorreo(),
                $usuario->obtenerContrasenaHash(),
            ]
        );

        $idGenerado = (int) DB::getPdo()->lastInsertId();

        return $this->buscarPorId($idGenerado);
    }

    public function buscarPorId(int $id): ?Usuario
    {
        $registro = DB::selectOne(
            'SELECT id, uuid, nombre, correo, contrasena_hash, creado_en, actualizado_en FROM usuarios WHERE id = ?',
            [$id]
        );

        if (!$registro) {
            return null;
        }

        return $this->mapearAUsuario($registro);
    }

    public function buscarPorCorreo(string $correo): ?Usuario
    {
        $registro = DB::selectOne(
            'SELECT id, uuid, nombre, correo, contrasena_hash, creado_en, actualizado_en FROM usuarios WHERE correo = ?',
            [$correo]
        );

        if (!$registro) {
            return null;
        }

        return $this->mapearAUsuario($registro);
    }

    public function buscarPorUuid(string $uuid): ?Usuario
    {
        $registro = DB::selectOne(
            'SELECT id, uuid, nombre, correo, contrasena_hash, creado_en, actualizado_en FROM usuarios WHERE uuid = ?',
            [$uuid]
        );

        if (!$registro) {
            return null;
        }

        return $this->mapearAUsuario($registro);
    }

    public function existeCorreo(string $correo): bool
    {
        $registro = DB::selectOne(
            'SELECT 1 AS existe FROM usuarios WHERE correo = ?',
            [$correo]
        );

        return $registro !== null;
    }

    private function mapearAUsuario(object $registro): Usuario
    {
        return new Usuario(
            (int) $registro->id,
            (string) $registro->uuid,
            (string) $registro->nombre,
            (string) $registro->correo,
            (string) $registro->contrasena_hash,
            (string) $registro->creado_en,
            (string) $registro->actualizado_en
        );
    }
}
