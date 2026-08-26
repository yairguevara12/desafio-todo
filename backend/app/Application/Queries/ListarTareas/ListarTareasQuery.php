<?php

namespace App\Application\Queries\ListarTareas;

class ListarTareasQuery
{
    public int $usuarioId;
    public string $idSeguimiento;

    public function __construct(int $usuarioId, string $idSeguimiento)
    {
        $this->usuarioId = $usuarioId;
        $this->idSeguimiento = $idSeguimiento;
    }
}
