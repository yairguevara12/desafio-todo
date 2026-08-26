import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';

import { IniciarSesionUseCase } from '../../../application/use-cases/iniciar-sesion.use-case';
import { ManejadorErroresService } from '../../../core/errors/manejador-errores.service';

@Component({
  selector: 'app-inicio-sesion',
  templateUrl: './inicio-sesion.page.html',
  styleUrls: ['./inicio-sesion.page.scss'],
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
export class InicioSesionPage implements OnInit {
  formulario!: FormGroup;
  cargando = false;
  mostrarContrasena = false;
  mensajeError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private iniciarSesionUseCase: IniciarSesionUseCase,
    private manejadorErrores: ManejadorErroresService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({ mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline });
  }

  ngOnInit(): void {
    this.formulario = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required]],
    });
  }

  alternarMostrarContrasena(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  iniciarSesion(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = null;
    this.cdr.markForCheck();

    const { correo, contrasena } = this.formulario.value;

    this.iniciarSesionUseCase
      .ejecutar(correo, contrasena)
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
          this.router.navigate(['/tareas']);
        },
        error: (err) => {
          this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }
}
