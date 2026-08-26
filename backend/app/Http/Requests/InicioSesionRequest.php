<?php

namespace App\Http\Requests;

class InicioSesionRequest extends FormRequestBase
{
    public function rules(): array
    {
        return [
            'correo' => ['required', 'string', 'email', 'max:190'],
            'contrasena' => ['required', 'string'],
        ];
    }
}
