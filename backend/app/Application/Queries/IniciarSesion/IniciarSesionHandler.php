<?php

namespace App\Application\Queries\IniciarSesion;

use App\Domain\Repositories\UsuarioRepositorioInterface;
use App\Domain\Services\TokenServiceInterface;
use Illuminate\Support\Facades\Hash;
use Psr\Log\LoggerInterface;
use InvalidArgumentException;

class IniciarSesionHandler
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

    public function manejar(IniciarSesionQuery $consulta): array
    {
        $this->logger->info('Iniciando proceso de inicio de sesion', [
            'idSeguimiento' => $consulta->idSeguimiento,
            'correo' => $consulta->correo,
        ]);

        $usuario = $this->usuarioRepositorio->buscarPorCorreo($consulta->correo);

        if (!$usuario || !Hash::check($consulta->contrasena, $usuario->obtenerContrasenaHash())) {
            $this->logger->warning('Credenciales de inicio de sesion invalidas', [
                'idSeguimiento' => $consulta->idSeguimiento,
                'correo' => $consulta->correo,
            ]);
            throw new InvalidArgumentException('Las credenciales ingresadas son incorrectas.');
        }

        $token = $this->tokenService->generarToken($usuario->obtenerUuid());

        $this->logger->info('Inicio de sesion exitoso', [
            'idSeguimiento' => $consulta->idSeguimiento,
            'usuarioUuid' => $usuario->obtenerUuid(),
        ]);

        return [
            'usuario' => $usuario,
            'token' => $token,
        ];
    }
}
