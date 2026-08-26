<?php

namespace App\Domain\Repositories;

use App\Domain\Entities\Usuario;

interface UsuarioRepositorioInterface
{
    public function guardar(Usuario $usuario): Usuario;
    public function buscarPorCorreo(string $correo): ?Usuario;
    public function buscarPorUuid(string $uuid): ?Usuario;
    public function existeCorreo(string $correo): bool;
}
