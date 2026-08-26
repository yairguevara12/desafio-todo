<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Str;

abstract class FormRequestBase extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function failedValidation(Validator $validator)
    {
        $idSeguimiento = (string) $this->header('X-Tracking-Id', Str::uuid()->toString());

        throw new HttpResponseException(response()->json([
            'exito' => false,
            'codigo' => 'VALIDACION_FALLIDA',
            'mensaje' => 'Los datos proporcionados no son validos.',
            'errores' => $validator->errors()->toArray(),
            'idSeguimiento' => $idSeguimiento,
        ], 422));
    }
}
