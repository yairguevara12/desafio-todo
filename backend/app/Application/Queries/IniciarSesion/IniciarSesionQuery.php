<?php

namespace App\Application\Queries\IniciarSesion;

class IniciarSesionQuery
{
    public string $correo;
    public string $contrasena;
    public string $idSeguimiento;

    public function __construct(string $correo, string $contrasena, string $idSeguimiento)
    {
        $this->correo = $correo;
        $this->contrasena = $contrasena;
        $this->idSeguimiento = $idSeguimiento;
    }
}
