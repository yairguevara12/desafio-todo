<?php

namespace App\Application\Commands\RegistrarUsuario;

class RegistrarUsuarioCommand
{
    public string $nombre;
    public string $correo;
    public string $contrasena;
    public string $idSeguimiento;

    public function __construct(string $nombre, string $correo, string $contrasena, string $idSeguimiento)
    {
        $this->nombre = $nombre;
        $this->correo = $correo;
        $this->contrasena = $contrasena;
        $this->idSeguimiento = $idSeguimiento;
    }
}
