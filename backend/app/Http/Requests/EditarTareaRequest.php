<?php

namespace App\Http\Requests;

class EditarTareaRequest extends FormRequestBase
{
    public function rules(): array
    {
        return [
            'titulo' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'completada' => ['required', 'boolean'],
        ];
    }
}
