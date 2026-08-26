<?php

namespace App\Application\Queries\ListarTareas;

use App\Domain\Repositories\TareaRepositorioInterface;
use Psr\Log\LoggerInterface;

class ListarTareasHandler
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

    public function manejar(ListarTareasQuery $consulta): array
    {
        $this->logger->info('Iniciando consulta de tareas del usuario', [
            'idSeguimiento' => $consulta->idSeguimiento,
            'usuarioId' => $consulta->usuarioId,
        ]);

        $tareas = $this->tareaRepositorio->listarPorUsuarioId($consulta->usuarioId);

        $this->logger->info('Consulta de tareas finalizada', [
            'idSeguimiento' => $consulta->idSeguimiento,
            'usuarioId' => $consulta->usuarioId,
            'totalTareas' => count($tareas),
        ]);

        return $tareas;
    }
}
