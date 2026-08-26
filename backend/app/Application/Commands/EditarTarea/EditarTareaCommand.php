<?php

namespace App\Application\Commands\EditarTarea;

class EditarTareaCommand
{
    public string $uuid;
    public int $usuarioId;
    public string $titulo;
    public ?string $descripcion;
    public bool $completada;
    public string $idSeguimiento;

    public function __construct(
        string $uuid,
        int $usuarioId,
        string $titulo,
        ?string $descripcion,
        bool $completada,
        string $idSeguimiento
    ) {
        $this->uuid = $uuid;
        $this->usuarioId = $usuarioId;
        $this->titulo = $titulo;
        $this->descripcion = $descripcion;
        $this->completada = $completada;
        $this->idSeguimiento = $idSeguimiento;
    }
}
