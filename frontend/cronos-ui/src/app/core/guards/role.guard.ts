import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';

export const roleGuard = (roles: string[]): CanActivateFn => {
  return () => {
    const keycloak = inject(KeycloakService);
    const router = inject(Router);

    const hasRole = roles.some(role => keycloak.isUserInRole(role));
    if (hasRole) {
      return true;
    }
    return router.parseUrl('/sin-acceso');
  };
};
