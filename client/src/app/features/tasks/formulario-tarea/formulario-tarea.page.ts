import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonContent,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonCheckbox,
  IonButton,
  IonSpinner,
} from '@ionic/angular';

import { CrearTareaUseCase } from '../../../application/use-cases/crear-tarea.use-case';
import { EditarTareaUseCase } from '../../../application/use-cases/editar-tarea.use-case';
import { ListarTareasUseCase } from '../../../application/use-cases/listar-tareas.use-case';
import { ManejadorErroresService } from '../../../core/errors/manejador-errores.service';

@Component({
  selector: 'app-formulario-tarea',
  templateUrl: './formulario-tarea.page.html',
  styleUrls: ['./formulario-tarea.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonCheckbox,
    IonButton,
    IonSpinner,
  ],
})
export class FormularioTareaPage implements OnInit {
  formulario!: FormGroup;
  esEdicion = false;
  tareaUuid: string | null = null;
  cargando = false;
  mensajeError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private crearTareaUseCase: CrearTareaUseCase,
    private editarTareaUseCase: EditarTareaUseCase,
    private listarTareasUseCase: ListarTareasUseCase,
    private manejadorErrores: ManejadorErroresService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.formulario = this.fb.group({
      titulo: ['', [Validators.required, Validators.maxLength(150)]],
      descripcion: [''],
      completada: [false],
    });

    this.tareaUuid = this.route.snapshot.paramMap.get('uuid');
    if (this.tareaUuid) {
      this.esEdicion = true;
      this.cargarTareaParaEditar(this.tareaUuid);
    }
  }

  cargarTareaParaEditar(uuid: string): void {
    this.cargando = true;
    this.listarTareasUseCase.ejecutar().subscribe({
      next: (tareas) => {
        this.cargando = false;
        const tarea = tareas.find((t) => t.uuid === uuid);
        if (tarea) {
          this.formulario.patchValue({
            titulo: tarea.titulo,
            descripcion: tarea.descripcion || '',
            completada: tarea.completada,
          });
        } else {
          this.mensajeError = 'La tarea solicitada no fue encontrada.';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
      },
    });
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = null;

    const { titulo, descripcion, completada } = this.formulario.value;

    if (this.esEdicion && this.tareaUuid) {
      this.editarTareaUseCase
        .ejecutar(this.tareaUuid, titulo, descripcion, completada)
        .subscribe({
          next: () => {
            this.cargando = false;
            this.router.navigate(['/tareas']);
          },
          error: (err) => {
            this.cargando = false;
            this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
          },
        });
    } else {
      this.crearTareaUseCase.ejecutar(titulo, descripcion).subscribe({
        next: () => {
          this.cargando = false;
          this.router.navigate(['/tareas']);
        },
        error: (err) => {
          this.cargando = false;
          this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
        },
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/tareas']);
  }
}
