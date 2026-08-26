<?php

namespace App\Domain\Entities;

class Usuario
{
    private ?int $id;
    private string $uuid;
    private string $nombre;
    private string $correo;
    private string $contrasenaHash;
    private ?string $creadoEn;
    private ?string $actualizadoEn;

    public function __construct(
        ?int $id,
        string $uuid,
        string $nombre,
        string $correo,
        string $contrasenaHash,
        ?string $creadoEn = null,
        ?string $actualizadoEn = null
    ) {
        $this->id = $id;
        $this->uuid = $uuid;
        $this->nombre = $nombre;
        $this->correo = $correo;
        $this->contrasenaHash = $contrasenaHash;
        $this->creadoEn = $creadoEn;
        $this->actualizadoEn = $actualizadoEn;
    }

    public function obtenerId(): ?int
    {
        return $this->id;
    }

    public function obtenerUuid(): string
    {
        return $this->uuid;
    }

    public function obtenerNombre(): string
    {
        return $this->nombre;
    }

    public function obtenerCorreo(): string
    {
        return $this->correo;
    }

    public function obtenerContrasenaHash(): string
    {
        return $this->contrasenaHash;
    }

    public function obtenerCreadoEn(): ?string
    {
        return $this->creadoEn;
    }

    public function obtenerActualizadoEn(): ?string
    {
        return $this->actualizadoEn;
    }

    public function aArreglo(): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'nombre' => $this->nombre,
            'correo' => $this->correo,
            'creadoEn' => $this->creadoEn,
            'actualizadoEn' => $this->actualizadoEn,
        ];
    }
}
