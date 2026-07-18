import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authToken = authService.getToken();

  let authReq = req;
  if (authToken && !req.url.includes('/auth/login') && !req.url.includes('/auth/register')) {
    authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${authToken}` }
    });
  }

  return next(authReq).pipe(
    catchError(error => {
      if (error instanceof HttpErrorResponse && error.status === 401
        && !req.url.includes('/auth/refresh') && !req.url.includes('/auth/login') && !req.url.includes('/auth/register')) {
        const token = authService.getToken();
        const refreshToken = authService.getRefreshToken();
        if (token && refreshToken) {
          return authService.refreshToken(token, refreshToken).pipe(
            switchMap(res => {
              const retryReq = req.clone({
                setHeaders: { Authorization: `Bearer ${res.token}` }
              });
              return next(retryReq);
            }),
            catchError(() => {
              authService.logout();
              window.location.href = '/login';
              return throwError(() => error);
            })
          );
        }
      }
      return throwError(() => error);
    })
  );
};
