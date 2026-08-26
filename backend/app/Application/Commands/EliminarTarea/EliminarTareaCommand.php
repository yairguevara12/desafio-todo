<?php

namespace App\Application\Commands\EliminarTarea;

class EliminarTareaCommand
{
    public string $uuid;
    public int $usuarioId;
    public string $idSeguimiento;

    public function __construct(string $uuid, int $usuarioId, string $idSeguimiento)
    {
        $this->uuid = $uuid;
        $this->usuarioId = $usuarioId;
        $this->idSeguimiento = $idSeguimiento;
    }
}
