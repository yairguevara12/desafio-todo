import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subscription, finalize } from 'rxjs';
import {
  IonHeader,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonSpinner,
  IonIcon,
  IonFab,
  IonFabButton,
  AlertController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  createOutline,
  trashOutline,
  logOutOutline,
  checkmarkCircleOutline,
  refreshOutline,
  checkmark,
  cloudOfflineOutline,
  syncOutline,
  alertCircleOutline,
  timeOutline,
  cloudDoneOutline,
} from 'ionicons/icons';

import { Tarea } from '../../../domain/entities/tarea.model';
import { ListarTareasUseCase } from '../../../application/use-cases/listar-tareas.use-case';
import { CambiarEstadoTareaUseCase } from '../../../application/use-cases/cambiar-estado-tarea.use-case';
import { EliminarTareaUseCase } from '../../../application/use-cases/eliminar-tarea.use-case';
import { CerrarSesionUseCase } from '../../../application/use-cases/cerrar-sesion.use-case';
import { ManejadorErroresService } from '../../../core/errors/manejador-errores.service';
import { SincronizacionService, InfoSincronizacion } from '../../../infrastructure/sync/sincronizacion.service';

@Component({
  selector: 'app-lista-tareas',
  templateUrl: './lista-tareas.page.html',
  styleUrls: ['./lista-tareas.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonSpinner,
    IonIcon,
    IonFab,
    IonFabButton,
  ],
})
export class ListaTareasPage implements OnInit, OnDestroy {
  tareas: Tarea[] = [];
  cargando = false;
  mensajeError: string | null = null;
  infoSync: InfoSincronizacion = {
    estado: 'TODO_SINCRONIZADO',
    conectado: true,
    cambiosPendientes: 0,
  };

  private suscripcionCarga?: Subscription;
  private suscripcionSync?: Subscription;
  private suscripcionNotif?: Subscription;

  constructor(
    private listarTareasUseCase: ListarTareasUseCase,
    private cambiarEstadoTareaUseCase: CambiarEstadoTareaUseCase,
    private eliminarTareaUseCase: EliminarTareaUseCase,
    private cerrarSesionUseCase: CerrarSesionUseCase,
    private sincronizacionService: SincronizacionService,
    private manejadorErrores: ManejadorErroresService,
    private alertController: AlertController,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      add,
      createOutline,
      trashOutline,
      logOutOutline,
      checkmarkCircleOutline,
      refreshOutline,
      checkmark,
      cloudOfflineOutline,
      syncOutline,
      alertCircleOutline,
      timeOutline,
      cloudDoneOutline,
    });
  }

  ngOnInit(): void {
    this.suscribirASincronizacion();
    this.cargarTareas();
  }

  ngOnDestroy(): void {
    if (this.suscripcionCarga) {
      this.suscripcionCarga.unsubscribe();
    }
    if (this.suscripcionSync) {
      this.suscripcionSync.unsubscribe();
    }
    if (this.suscripcionNotif) {
      this.suscripcionNotif.unsubscribe();
    }
  }

  ionViewWillEnter(): void {
    this.cargarTareas();
  }

  suscribirASincronizacion(): void {
    this.suscripcionSync = this.sincronizacionService.obtenerEstadoObservable().subscribe((info) => {
      this.infoSync = info;
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    });

    this.suscripcionNotif = this.sincronizacionService.obtenerNotificacionTareasObservable().subscribe(() => {
      this.cargarTareas();
    });
  }

  reintentarSincronizacion(): void {
    this.sincronizacionService.sincronizar();
    this.cargarTareas();
  }

  cargarTareas(): void {
    if (this.suscripcionCarga) {
      this.suscripcionCarga.unsubscribe();
    }

    this.cargando = true;
    this.mensajeError = null;
    this.cdr.markForCheck();

    this.suscripcionCarga = this.listarTareasUseCase
      .ejecutar()
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (resultado) => {
          this.tareas = resultado;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }

  alternarEstadoTarea(tarea: Tarea): void {
    const estadoAnterior = tarea.completada;
    tarea.completada = !estadoAnterior;
    this.cdr.markForCheck();

    this.cambiarEstadoTareaUseCase.ejecutar(tarea).subscribe({
      next: (tareaActualizada) => {
        tarea.completada = tareaActualizada.completada;
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (err) => {
        tarea.completada = estadoAnterior;
        this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
    });
  }

  async confirmarEliminacion(tarea: Tarea): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar tarea',
      message: `¿Estás seguro de que deseas eliminar "${tarea.titulo}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarTarea(tarea.uuid);
          },
        },
      ],
    });

    await alert.present();
  }

  eliminarTarea(uuid: string): void {
    this.eliminarTareaUseCase.ejecutar(uuid).subscribe({
      next: () => {
        this.tareas = this.tareas.filter((t) => t.uuid !== uuid);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeError = this.manejadorErrores.obtenerMensajeError(err);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
    });
  }

  async cerrarSesion(): Promise<void> {
    await this.cerrarSesionUseCase.ejecutar();
    this.router.navigate(['/autenticacion/inicio-sesion']);
  }
}
