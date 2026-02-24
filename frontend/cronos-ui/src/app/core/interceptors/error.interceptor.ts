import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { KeycloakService } from 'keycloak-angular';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const keycloak = inject(KeycloakService);
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError(error => {
      switch (error.status) {
        case 401:
          // No llamar a keycloak.login() aquí: causa bucle infinito de redirección.
          // El APP_INITIALIZER ya gestiona la autenticación al arrancar la app.
          // Si el token expiró, el authInterceptor (updateToken) ya gestiona el refresco.
          notification.warning('Sesión expirada. Por favor, recarga la página.');
          break;
        case 403:
          notification.error('No tiene permisos para realizar esta acción');
          break;
        case 404:
          notification.warning(error.error?.message || 'Recurso no encontrado');
          break;
        case 409:
          notification.error(error.error?.message || 'Conflicto: ya existe un registro con los mismos datos');
          break;
        case 400:
          const validationMsg = error.error?.errors
            ? error.error.errors.map((e: any) => e.message).join(', ')
            : error.error?.message || 'Error de validación';
          notification.error(validationMsg);
          break;
        case 500:
          notification.error('Error interno del servidor. Inténtelo de nuevo más tarde');
          break;
        default:
          if (error.status >= 400) {
            notification.error('Ha ocurrido un error inesperado');
          }
      }
      return throwError(() => error);
    })
  );
};
