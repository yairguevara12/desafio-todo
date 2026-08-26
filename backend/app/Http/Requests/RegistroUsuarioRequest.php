<?php

namespace App\Http\Requests;

class RegistroUsuarioRequest extends FormRequestBase
{
    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:100'],
            'correo' => ['required', 'string', 'email', 'max:190'],
            'contrasena' => ['required', 'string', 'min:6'],
        ];
    }
}
