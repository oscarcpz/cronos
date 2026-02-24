import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { from, switchMap } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const keycloak = inject(KeycloakService);

  if (!keycloak.getKeycloakInstance()?.authenticated) {
    return next(req);
  }

  return from(
    keycloak.updateToken(30).catch(() => false)
  ).pipe(
    switchMap(() => {
      const token = keycloak.getKeycloakInstance().token;
      if (token) {
        req = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      }
      return next(req);
    })
  );
};
