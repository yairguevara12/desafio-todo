import { Routes } from '@angular/router';
import { autenticacionGuard } from './core/guards/autenticacion.guard';
import { sinAutenticacionGuard } from './core/guards/sin-autenticacion.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tareas',
    pathMatch: 'full',
  },
  {
    path: 'autenticacion',
    children: [
      {
        path: '',
        redirectTo: 'inicio-sesion',
        pathMatch: 'full',
      },
      {
        path: 'inicio-sesion',
        canActivate: [sinAutenticacionGuard],
        loadComponent: () =>
          import('./features/auth/inicio-sesion/inicio-sesion.page').then((m) => m.InicioSesionPage),
      },
      {
        path: 'registro',
        canActivate: [sinAutenticacionGuard],
        loadComponent: () =>
          import('./features/auth/registro/registro.page').then((m) => m.RegistroPage),
      },
    ],
  },
  {
    path: 'tareas',
    canActivate: [autenticacionGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/tasks/lista-tareas/lista-tareas.page').then((m) => m.ListaTareasPage),
      },
      {
        path: 'nueva',
        loadComponent: () =>
          import('./features/tasks/formulario-tarea/formulario-tarea.page').then((m) => m.FormularioTareaPage),
      },
      {
        path: ':uuid/editar',
        loadComponent: () =>
          import('./features/tasks/formulario-tarea/formulario-tarea.page').then((m) => m.FormularioTareaPage),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'tareas',
  },
];
