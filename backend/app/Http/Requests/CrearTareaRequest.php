<?php

namespace App\Http\Requests;

class CrearTareaRequest extends FormRequestBase
{
    public function rules(): array
    {
        return [
            'uuid' => ['required', 'string', 'uuid'],
            'titulo' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'completada' => ['sometimes', 'boolean'],
        ];
    }
}
