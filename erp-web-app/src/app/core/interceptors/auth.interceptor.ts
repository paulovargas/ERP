import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';
import { MOCK_TOKEN } from './mock.interceptor';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  if (!environment.mock && token === `Bearer ${MOCK_TOKEN}`) {
    authService.logout();
    return next(request);
  }

  const authRequest = token
    ? request.clone({
        setHeaders: {
          Authorization: token
        }
      })
    : request;

  return next(authRequest).pipe(
    catchError((error: unknown) => {
      if (isUnauthorized(error)) {
        authService.logout();
        void router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};

function isUnauthorized(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 401;
}
