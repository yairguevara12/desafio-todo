<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tareas', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->charset('ascii')->collation('ascii_bin')->unique('uq_tareas_uuid');
            $table->unsignedBigInteger('usuario_id');
            $table->string('titulo', 150);
            $table->text('descripcion')->nullable();
            $table->boolean('completada')->default(false);
            $table->dateTime('creado_en')->useCurrent();
            $table->dateTime('actualizado_en')->useCurrent()->useCurrentOnUpdate();

            $table->foreign('usuario_id', 'fk_tareas_usuario')
                ->references('id')
                ->on('usuarios')
                ->onUpdate('RESTRICT')
                ->onDelete('CASCADE');

            $table->index(['usuario_id', 'actualizado_en'], 'idx_tareas_usuario_actualizado');
            $table->index(['usuario_id', 'completada'], 'idx_tareas_usuario_completada');
        });

        DB::statement('ALTER TABLE tareas ADD CONSTRAINT chk_tareas_completada CHECK (completada IN (0, 1))');
    }

    public function down(): void
    {
        Schema::dropIfExists('tareas');
    }
};
