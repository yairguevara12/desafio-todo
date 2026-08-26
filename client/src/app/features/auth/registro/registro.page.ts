import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import {
  IonContent,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonSpinner,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, personOutline } from 'ionicons/icons';

import { RegistrarUsuarioUseCase } from '../../../application/use-cases/registrar-usuario.use-case';
import { ManejadorErroresService } from '../../../core/errors/manejador-errores.service';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonSpinner,
    IonIcon,
  ],
})
export class RegistroPage implements OnInit {
  formulario!: FormGroup;
  cargando = false;
  mostrarContrasena = false;
  mensajeError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private registrarUsuarioUseCase: RegistrarUsuarioUseCase,
    private manejadorErrores: ManejadorErroresService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({ mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, personOutline });
  }

  ngOnInit(): void {
    this.formulario = this.fb.group(
      {
        nombre: ['', [Validators.required]],
        correo: ['', [Validators.required, Validators.email]],
        contrasena: ['', [Validators.required, Validators.minLength(6)]],
        confirmarContrasena: ['', [Validators.required]],
      },
      { validators: this.validarCoincidenciaContrasenas }
    );
  }

  validarCoincidenciaContrasenas(control: AbstractControl): ValidationErrors | null {
    const contrasena = control.get('contrasena')?.value;
    const confirmarContrasena = control.get('confirmarContrasena')?.value;

    if (contrasena && confirmarContrasena && contrasena !== confirmarContrasena) {
      return { contrasenasNoCoinciden: true };
    }

    return null;
  }

  alternarMostrarContrasena(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  errorContrasenasNoCoinciden(): boolean {
    const confirmarControl = this.formulario.get('confirmarContrasena');
    return Boolean(
      this.formulario.hasError('contrasenasNoCoinciden') &&
        confirmarControl &&
        (confirmarControl.dirty || confirmarControl.touched)
    );
  }

  registrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = null;
    this.cdr.markForCheck();

    const { nombre, correo, contrasena } = this.formulario.value;

    this.registrarUsuarioUseCase
      .ejecutar(nombre, correo, contrasena)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.cargando = false;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.router.navigate(['/autenticacion/inicio-sesion']);
        },
        error: (err) => {
          this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }
}
