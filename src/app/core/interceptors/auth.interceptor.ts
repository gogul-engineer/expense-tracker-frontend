import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { StorageService } from '../services/storage.service';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const storage = inject(StorageService);
  const authService = inject(AuthService);
  const router = inject(Router);

  let authReq = req;
  const token = storage.getAccessToken();

  if (token && !req.url.includes('/auth/login') && !req.url.includes('/auth/signup') && !req.url.includes('/auth/verify-otp')) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Auto-refresh on 401 Unauthorized
      if (error.status === 401 && !req.url.includes('/auth/')) {
        const refreshToken = storage.getRefreshToken();
        if (refreshToken) {
          return authService.refreshToken().pipe(
            switchMap(res => {
              if (res.status === 'SUCCESS' && res.response) {
                const retryReq = req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${res.response.accessToken}`
                  }
                });
                return next(retryReq);
              }
              storage.clear();
              router.navigate(['/login']);
              return throwError(() => error);
            }),
            catchError(refreshErr => {
              storage.clear();
              router.navigate(['/login']);
              return throwError(() => refreshErr);
            })
          );
        } else {
          storage.clear();
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
