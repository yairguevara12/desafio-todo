<?php

namespace App\Domain\Services;

interface TokenServiceInterface
{
    public function generarToken(string $usuarioUuid): string;
    public function validarToken(string $token): ?array;
}
