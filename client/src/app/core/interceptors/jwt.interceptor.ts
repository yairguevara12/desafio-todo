import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStoragePort);
  const router = inject(Router);

  return from(tokenStorage.obtenerToken()).pipe(
    switchMap((token) => {
      let peticionClonada = req;
      if (token) {
        peticionClonada = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      return next(peticionClonada).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            from(tokenStorage.eliminarToken()).subscribe();
            router.navigate(['/autenticacion/inicio-sesion']);
          }
          return throwError(() => error);
        })
      );
    })
  );
};
