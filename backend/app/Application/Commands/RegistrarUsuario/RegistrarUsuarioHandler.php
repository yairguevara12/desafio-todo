<?php

namespace App\Application\Commands\RegistrarUsuario;

use App\Domain\Entities\Usuario;
use App\Domain\Repositories\UsuarioRepositorioInterface;
use App\Domain\Services\TokenServiceInterface;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Psr\Log\LoggerInterface;
use InvalidArgumentException;

class RegistrarUsuarioHandler
{
    private UsuarioRepositorioInterface $usuarioRepositorio;
    private TokenServiceInterface $tokenService;
    private LoggerInterface $logger;

    public function __construct(
        UsuarioRepositorioInterface $usuarioRepositorio,
        TokenServiceInterface $tokenService,
        LoggerInterface $logger
    ) {
        $this->usuarioRepositorio = $usuarioRepositorio;
        $this->tokenService = $tokenService;
        $this->logger = $logger;
    }

    public function manejar(RegistrarUsuarioCommand $comando): array
    {
        $this->logger->info('Iniciando registro de usuario', [
            'idSeguimiento' => $comando->idSeguimiento,
            'correo' => $comando->correo,
        ]);

        if ($this->usuarioRepositorio->existeCorreo($comando->correo)) {
            $this->logger->warning('Intento de registro con correo existente', [
                'idSeguimiento' => $comando->idSeguimiento,
                'correo' => $comando->correo,
            ]);
            throw new InvalidArgumentException('El correo electronico ya se encuentra registrado.');
        }

        $uuid = Str::uuid()->toString();
        $contrasenaHash = Hash::make($comando->contrasena);

        $nuevoUsuario = new Usuario(
            null,
            $uuid,
            $comando->nombre,
            $comando->correo,
            $contrasenaHash
        );

        $usuarioGuardado = $this->usuarioRepositorio->guardar($nuevoUsuario);
        $token = $this->tokenService->generarToken($usuarioGuardado->obtenerUuid());

        $this->logger->info('Usuario registrado exitosamente', [
            'idSeguimiento' => $comando->idSeguimiento,
            'usuarioUuid' => $usuarioGuardado->obtenerUuid(),
        ]);

        return [
            'usuario' => $usuarioGuardado,
            'token' => $token,
        ];
    }
}
