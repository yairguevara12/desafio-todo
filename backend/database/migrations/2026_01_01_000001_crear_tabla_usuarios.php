<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('usuarios', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->charset('ascii')->collation('ascii_bin')->unique('uq_usuarios_uuid');
            $table->string('nombre', 100);
            $table->string('correo', 190)->unique('uq_usuarios_correo');
            $table->string('contrasena_hash', 255);
            $table->dateTime('creado_en')->useCurrent();
            $table->dateTime('actualizado_en')->useCurrent()->useCurrentOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('usuarios');
    }
};
