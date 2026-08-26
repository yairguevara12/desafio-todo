import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { jwtInterceptor } from './app/core/interceptors/jwt.interceptor';
import { AutenticacionRepositorioPort } from './app/domain/ports/autenticacion-repositorio.port';
import { TareaRepositorioPort } from './app/domain/ports/tarea-repositorio.port';
import { TokenStoragePort } from './app/domain/ports/token-storage.port';
import { ConectividadPort } from './app/domain/ports/conectividad.port';
import { LoggerPort } from './app/domain/ports/logger.port';
import { AutenticacionApiAdapter } from './app/infrastructure/api/autenticacion-api.adapter';
import { TareaDelegadorAdapter } from './app/infrastructure/tarea-delegador.adapter';
import { TokenStorageAdapter } from './app/infrastructure/storage/token-storage.adapter';
import { ConectividadService } from './app/core/connectivity/conectividad.service';
import { LoggerService } from './app/core/logging/logger.service';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    { provide: AutenticacionRepositorioPort, useClass: AutenticacionApiAdapter },
    { provide: TareaRepositorioPort, useClass: TareaDelegadorAdapter },
    { provide: TokenStoragePort, useClass: TokenStorageAdapter },
    { provide: ConectividadPort, useClass: ConectividadService },
    { provide: LoggerPort, useClass: LoggerService },
  ],
});
