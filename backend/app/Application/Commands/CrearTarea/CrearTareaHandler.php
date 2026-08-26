<?php

namespace App\Application\Commands\CrearTarea;

use App\Domain\Entities\Tarea;
use App\Domain\Repositories\TareaRepositorioInterface;
use Psr\Log\LoggerInterface;
use RuntimeException;

class CrearTareaHandler
{
    private TareaRepositorioInterface $tareaRepositorio;
    private LoggerInterface $logger;

    public function __construct(
        TareaRepositorioInterface $tareaRepositorio,
        LoggerInterface $logger
    ) {
        $this->tareaRepositorio = $tareaRepositorio;
        $this->logger = $logger;
    }

    public function manejar(CrearTareaCommand $comando): Tarea
    {
        $this->logger->info('Iniciando creacion de tarea', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $comando->uuid,
            'usuarioId' => $comando->usuarioId,
        ]);

        $tareaExistente = $this->tareaRepositorio->buscarPorUuid($comando->uuid);

        if ($tareaExistente !== null) {
            if ($tareaExistente->obtenerUsuarioId() === $comando->usuarioId) {
                $this->logger->info('Reintento idempotente de creacion de tarea', [
                    'idSeguimiento' => $comando->idSeguimiento,
                    'tareaUuid' => $comando->uuid,
                    'usuarioId' => $comando->usuarioId,
                ]);
                return $tareaExistente;
            }

            $this->logger->warning('Conflicto de UUID de tarea con otro usuario', [
                'idSeguimiento' => $comando->idSeguimiento,
                'tareaUuid' => $comando->uuid,
            ]);
            throw new RuntimeException('Conflicto: El identificador de la tarea ya se encuentra registrado.', 409);
        }

        $nuevaTarea = new Tarea(
            null,
            $comando->uuid,
            $comando->usuarioId,
            $comando->titulo,
            $comando->descripcion,
            $comando->completada
        );

        $tareaGuardada = $this->tareaRepositorio->guardar($nuevaTarea);

        $this->logger->info('Tarea creada exitosamente', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $tareaGuardada->obtenerUuid(),
            'usuarioId' => $comando->usuarioId,
        ]);

        return $tareaGuardada;
    }
}
