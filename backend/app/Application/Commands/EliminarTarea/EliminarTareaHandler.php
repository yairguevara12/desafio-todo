<?php

namespace App\Application\Commands\EliminarTarea;

use App\Domain\Repositories\TareaRepositorioInterface;
use Psr\Log\LoggerInterface;
use RuntimeException;

class EliminarTareaHandler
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

    public function manejar(EliminarTareaCommand $comando): void
    {
        $this->logger->info('Iniciando eliminacion de tarea', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $comando->uuid,
            'usuarioId' => $comando->usuarioId,
        ]);

        $tareaExistente = $this->tareaRepositorio->buscarPorUuidYUsuarioId($comando->uuid, $comando->usuarioId);

        if (!$tareaExistente) {
            $this->logger->warning('Tarea no encontrada para eliminacion o no pertenece al usuario', [
                'idSeguimiento' => $comando->idSeguimiento,
                'tareaUuid' => $comando->uuid,
                'usuarioId' => $comando->usuarioId,
            ]);
            throw new RuntimeException('Tarea no encontrada.', 404);
        }

        $this->tareaRepositorio->eliminar($comando->uuid, $comando->usuarioId);

        $this->logger->info('Tarea eliminada exitosamente', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $comando->uuid,
            'usuarioId' => $comando->usuarioId,
        ]);
    }
}
