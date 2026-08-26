<?php

namespace App\Application\Commands\EditarTarea;

use App\Domain\Entities\Tarea;
use App\Domain\Repositories\TareaRepositorioInterface;
use Psr\Log\LoggerInterface;
use RuntimeException;

class EditarTareaHandler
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

    public function manejar(EditarTareaCommand $comando): Tarea
    {
        $this->logger->info('Iniciando edicion de tarea', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $comando->uuid,
            'usuarioId' => $comando->usuarioId,
        ]);

        $tareaExistente = $this->tareaRepositorio->buscarPorUuidYUsuarioId($comando->uuid, $comando->usuarioId);

        if (!$tareaExistente) {
            $this->logger->warning('Tarea no encontrada para edicion o no pertenece al usuario', [
                'idSeguimiento' => $comando->idSeguimiento,
                'tareaUuid' => $comando->uuid,
                'usuarioId' => $comando->usuarioId,
            ]);
            throw new RuntimeException('Tarea no encontrada.', 404);
        }

        $tareaModificada = new Tarea(
            $tareaExistente->obtenerId(),
            $comando->uuid,
            $comando->usuarioId,
            $comando->titulo,
            $comando->descripcion,
            $comando->completada,
            $tareaExistente->obtenerCreadoEn(),
            null
        );

        $tareaActualizada = $this->tareaRepositorio->actualizar($tareaModificada);

        $this->logger->info('Tarea editada exitosamente', [
            'idSeguimiento' => $comando->idSeguimiento,
            'tareaUuid' => $comando->uuid,
            'usuarioId' => $comando->usuarioId,
        ]);

        return $tareaActualizada;
    }
}
