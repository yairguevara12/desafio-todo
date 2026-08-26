<?php

namespace App\Domain\Entities;

class Tarea
{
    private ?int $id;
    private string $uuid;
    private int $usuarioId;
    private string $titulo;
    private ?string $descripcion;
    private bool $completada;
    private ?string $creadoEn;
    private ?string $actualizadoEn;

    public function __construct(
        ?int $id,
        string $uuid,
        int $usuarioId,
        string $titulo,
        ?string $descripcion,
        bool $completada,
        ?string $creadoEn = null,
        ?string $actualizadoEn = null
    ) {
        $this->id = $id;
        $this->uuid = $uuid;
        $this->usuarioId = $usuarioId;
        $this->titulo = $titulo;
        $this->descripcion = $descripcion;
        $this->completada = $completada;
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

    public function obtenerUsuarioId(): int
    {
        return $this->usuarioId;
    }

    public function obtenerTitulo(): string
    {
        return $this->titulo;
    }

    public function obtenerDescripcion(): ?string
    {
        return $this->descripcion;
    }

    public function estaCompletada(): bool
    {
        return $this->completada;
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
            'uuid' => $this->uuid,
            'titulo' => $this->titulo,
            'descripcion' => $this->descripcion,
            'completada' => $this->completada,
            'creadoEn' => $this->creadoEn,
            'actualizadoEn' => $this->actualizadoEn,
        ];
    }
}
