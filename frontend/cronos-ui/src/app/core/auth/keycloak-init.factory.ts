import { KeycloakService } from 'keycloak-angular';
import { environment } from '@environments/environment';

export function initializeKeycloak(keycloak: KeycloakService): () => Promise<boolean> {
  return () =>
    keycloak.init({
      config: {
        url: environment.keycloak.url,
        realm: environment.keycloak.realm,
        clientId: environment.keycloak.clientId
      },
      initOptions: {
        onLoad: 'login-required',
        pkceMethod: 'S256',
        checkLoginIframe: false,
        silentCheckSsoFallback: false
      },
      enableBearerInterceptor: false,
      loadUserProfileAtStartUp: false
    });
}
