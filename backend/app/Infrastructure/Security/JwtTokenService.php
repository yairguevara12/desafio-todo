<?php

namespace App\Infrastructure\Security;

use App\Domain\Services\TokenServiceInterface;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Exception;

class JwtTokenService implements TokenServiceInterface
{
    private string $secreto;
    private int $duracionMinutos;

    public function __construct(?string $secreto = null, ?int $duracionMinutos = null)
    {
        $this->secreto = $secreto ?? (string) env('JWT_SECRET', '');
        $this->duracionMinutos = $duracionMinutos ?? (int) env('JWT_TTL', 60);
    }

    public function generarToken(string $usuarioUuid): string
    {
        $tiempoActual = time();
        $tiempoExpiracion = $tiempoActual + ($this->duracionMinutos * 60);

        $payload = [
            'iss' => config('app.url', 'http://localhost'),
            'sub' => $usuarioUuid,
            'iat' => $tiempoActual,
            'exp' => $tiempoExpiracion,
        ];

        return JWT::encode($payload, $this->secreto, 'HS256');
    }

    public function validarToken(string $token): ?array
    {
        try {
            $decoded = JWT::decode($token, new Key($this->secreto, 'HS256'));
            return (array) $decoded;
        } catch (Exception $e) {
            return null;
        }
    }
}
