import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';

export const autenticacionGuard: CanActivateFn = async (route, state) => {
  const tokenStorage = inject(TokenStoragePort);
  const router = inject(Router);

  const token = await tokenStorage.obtenerToken();
  if (token) {
    return true;
  }

  router.navigate(['/autenticacion/inicio-sesion']);
  return false;
};
