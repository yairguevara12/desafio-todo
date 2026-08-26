import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenStoragePort } from '../../domain/ports/token-storage.port';

export const sinAutenticacionGuard: CanActivateFn = async (route, state) => {
  const tokenStorage = inject(TokenStoragePort);
  const router = inject(Router);

  const token = await tokenStorage.obtenerToken();
  if (!token) {
    return true;
  }

  router.navigate(['/tareas']);
  return false;
};
