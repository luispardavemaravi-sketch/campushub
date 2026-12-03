import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth';

// Adjunta el JWT de la sesión a las solicitudes privadas del panel.
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.obtenerToken();
  if (!token || req.url.endsWith('/auth/login')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError(error => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.cerrarSesion();
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
