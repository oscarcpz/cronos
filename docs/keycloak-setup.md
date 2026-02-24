# Guía de Configuración de Keycloak para Cronos

## Índice
1. [Introducción](#introducción)
2. [Acceso a la consola de administración](#acceso-a-la-consola-de-administración)
3. [Verificar el realm importado](#verificar-el-realm-importado)
4. [Configuración de clientes](#configuración-de-clientes)
5. [Gestión de roles](#gestión-de-roles)
6. [Gestión de usuarios](#gestión-de-usuarios)
7. [Configuración para producción](#configuración-para-producción)
8. [Obtener tokens de acceso (ejemplos)](#obtener-tokens-de-acceso-ejemplos)
9. [Resolución de problemas](#resolución-de-problemas)

---

## Introducción

Cronos utiliza **Keycloak 23** como proveedor de identidad y autorización. La autenticación se delega completamente a Keycloak mediante el protocolo **OpenID Connect (OIDC)** con flujo **Authorization Code + PKCE**.

### Arquitectura de seguridad

```
Browser (Angular) ──PKCE──► Keycloak ◄──JWT verify── Spring Boot API
                    token         realm: cronos
```

- **cronos-frontend**: Cliente público (Angular), usa PKCE
- **cronos-api**: Resource server (Spring Boot), valida JWT

---

## Acceso a la consola de administración

1. Levanta el stack con Docker Compose:
   ```bash
   docker compose up -d
   ```

2. Espera a que Keycloak esté disponible (puede tardar 1-2 minutos):
   ```bash
   docker compose logs -f keycloak
   # Busca: "Keycloak 23.x.x on JVM (powered by Quarkus x.x.x) started in..."
   ```

3. Abre el navegador en: **http://localhost:8080**

4. Haz clic en **"Administration Console"**

5. Credenciales de administrador:
   - **Usuario**: `admin`
   - **Contraseña**: `admin`

> ⚠️ **Importante**: Cambia las credenciales de administrador antes de desplegar en producción.

---

## Verificar el realm importado

Al iniciar Keycloak con `--import-realm`, el realm `cronos` debería importarse automáticamente.

### Verificación

1. En la consola admin, haz clic en el menú desplegable del realm (esquina superior izquierda)
2. Deberías ver el realm **"cronos"** en la lista
3. Selecciónalo

Si no aparece, puedes importarlo manualmente:
1. Ve a **Realm settings** → menú de acciones → **Partial import**
2. Sube el fichero `infrastructure/keycloak/realm-export.json`
3. Selecciona todas las opciones de importación
4. Haz clic en **Import**

---

## Configuración de clientes

### Cliente: cronos-frontend (Angular)

Este cliente usa el flujo **Authorization Code + PKCE** (sin client secret).

**Configuración actual:**
| Campo | Valor |
|---|---|
| Client ID | `cronos-frontend` |
| Client type | Public |
| Standard flow | Enabled |
| PKCE method | S256 |
| Redirect URIs | `http://localhost:4200/*` |
| Web origins | `http://localhost:4200` |

**Para verificar/editar:**
1. Navega a **Clients** → `cronos-frontend`
2. En la pestaña **Settings**, verifica los campos anteriores
3. En la pestaña **Advanced**, confirma: `Proof Key for Code Exchange Code Challenge Method = S256`

### Cliente: cronos-api (Spring Boot)

Este cliente es **bearer-only** (solo verifica tokens, no inicia flujos de autenticación).

**Configuración:**
| Campo | Valor |
|---|---|
| Client ID | `cronos-api` |
| Client type | Bearer-only |
| Standard flow | Disabled |

---

## Gestión de roles

Cronos usa 4 roles de **realm level**:

| Rol | Descripción | Permisos |
|---|---|---|
| `ADMIN` | Administrador total | Acceso a todo: CRUD empleados, proyectos, configuración |
| `MANAGER` | Manager/Responsable | Gestión de proyectos y equipos, ver reportes |
| `EMPLEADO` | Empleado | Imputar horas, registrar vacaciones propias |
| `FINANCIERO` | Financiero/Contabilidad | Ver datos económicos, generar informes de facturación |

### Ver roles existentes

1. Navega a **Realm roles**
2. Deberías ver los 4 roles listados

### Crear un nuevo rol (si es necesario)

1. Haz clic en **Create role**
2. Introduce el **Role name** (ej: `SUPERVISOR`)
3. Haz clic en **Save**

---

## Gestión de usuarios

### Usuarios de prueba pre-configurados

| Usuario | Contraseña | Rol | Email |
|---|---|---|---|
| `admin` | `admin123` | ADMIN | admin@cronos.local |
| `manager` | `manager123` | MANAGER | manager@cronos.local |
| `empleado` | `empleado123` | EMPLEADO | empleado@cronos.local |
| `financiero` | `financiero123` | FINANCIERO | financiero@cronos.local |

### Crear un nuevo usuario

1. Navega a **Users** → **Create new user**
2. Completa los campos:
   - **Username**: nombre de usuario
   - **Email**: correo electrónico
   - **First name** / **Last name**
   - Activa **Email verified**
3. Haz clic en **Create**
4. Ve a la pestaña **Credentials** → **Set password**
   - Introduce la contraseña
   - Desactiva **Temporary** para que no se fuerce el cambio
5. Ve a la pestaña **Role mapping** → **Assign role**
6. Filtra por **Filter by realm roles** y asigna el rol correspondiente

### Vincular usuario Keycloak con empleado en Cronos

Para que el backend identifique al empleado logueado:

1. En Keycloak, ve al usuario → pestaña **Details** → copia el **ID** (UUID)
2. En la aplicación Cronos, al crear/editar el empleado, pega el UUID en el campo **"ID de usuario Keycloak"**
3. Esto permite que el backend resuelva `JWT sub → employee record`

---

## Configuración para producción

### 1. Cambiar URLs del cliente

1. Navega a **Clients** → `cronos-frontend`
2. En **Valid redirect URIs**, añade tu dominio:
   ```
   https://tu-dominio.com/*
   ```
3. En **Web origins**, añade:
   ```
   https://tu-dominio.com
   ```
4. Guarda los cambios

### 2. Activar HTTPS en Keycloak

En producción, configura SSL. Las variables de entorno en `docker-compose.yml`:
```yaml
KC_HOSTNAME: tu-dominio.com
KC_HOSTNAME_STRICT: "true"
KC_HTTPS_CERTIFICATE_FILE: /opt/keycloak/conf/tls.crt
KC_HTTPS_CERTIFICATE_KEY_FILE: /opt/keycloak/conf/tls.key
KC_HTTP_ENABLED: "false"
```

### 3. Configurar base de datos separada

En producción, Keycloak debe usar su propia base de datos PostgreSQL. El `docker-compose.yml` ya está configurado para usar `cronos_keycloak` como base de datos separada.

### 4. Cambiar contraseñas de administrador

```bash
docker exec -it cronos-keycloak /opt/keycloak/bin/kcadm.sh \
  config credentials --server http://localhost:8080 \
  --realm master --user admin --password admin

docker exec -it cronos-keycloak /opt/keycloak/bin/kcadm.sh \
  set-password -r master --username admin --new-password TU_NUEVA_CONTRASEÑA
```

### 5. Actualizar application.yml del backend

```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://tu-dominio.com/realms/cronos
```

### 6. Actualizar environment.prod.ts del frontend

```typescript
export const environment = {
  production: true,
  apiUrl: '/api',
  keycloak: {
    url: 'https://tu-dominio.com',
    realm: 'cronos',
    clientId: 'cronos-frontend'
  }
};
```

---

## Obtener tokens de acceso (ejemplos)

### Obtener token con cURL (para desarrollo/testing)

```bash
# Obtener token para el usuario admin
curl -X POST \
  http://localhost:8080/realms/cronos/protocol/openid-connect/token \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'grant_type=password' \
  -d 'client_id=cronos-frontend' \
  -d 'username=admin' \
  -d 'password=admin123' \
  -d 'scope=openid'
```

Respuesta:
```json
{
  "access_token": "eyJhbGci...",
  "expires_in": 1800,
  "refresh_expires_in": 28800,
  "refresh_token": "eyJhbGci...",
  "token_type": "Bearer"
}
```

### Llamar a la API con el token

```bash
TOKEN="eyJhbGci..."

curl -X GET \
  http://localhost:8090/api/employees \
  -H "Authorization: Bearer $TOKEN"
```

### Decodificar el token JWT (para depuración)

```bash
# Decodifica el payload del JWT (sin verificar firma)
echo "eyJhbGci..." | cut -d'.' -f2 | base64 -d | python3 -m json.tool
```

El payload debería contener:
```json
{
  "sub": "uuid-del-usuario",
  "realm_access": {
    "roles": ["ADMIN", "offline_access", "uma_authorization"]
  },
  "name": "Admin Cronos",
  "email": "admin@cronos.local"
}
```

---

## Resolución de problemas

### Keycloak no inicia

**Síntoma**: El contenedor de Keycloak se reinicia continuamente.

**Causa**: La base de datos `cronos_keycloak` no existe.

**Solución**: El fichero `infrastructure/postgres/init.sql` debería crear la base de datos automáticamente. Verifica los logs de PostgreSQL:
```bash
docker compose logs postgres
```

Si es necesario, crea la base de datos manualmente:
```bash
docker exec -it cronos-postgres psql -U cronos -c "CREATE DATABASE cronos_keycloak;"
```

### El realm no se importa automáticamente

**Síntoma**: Keycloak arranca pero solo existe el realm `master`.

**Solución**:
1. Verifica que el fichero `infrastructure/keycloak/realm-export.json` existe
2. Verifica el mapeo de volumen en `docker-compose.yml`
3. Importa manualmente via UI (ver sección anterior)

### Error 401 al llamar a la API

**Síntoma**: La API devuelve 401 Unauthorized.

**Causas y soluciones**:
1. **Token caducado**: El token dura 30 minutos. Renuévalo.
2. **issuer-uri incorrecto**: Verifica que `spring.security.oauth2.resourceserver.jwt.issuer-uri` apunta al Keycloak correcto.
3. **Realm name incorrecto**: El issuer URI debe terminar en `/realms/cronos`.

### Error "roles not found" - acceso denegado por falta de roles

**Síntoma**: Autenticación OK pero 403 Forbidden.

**Causa**: El `KeycloakRoleConverter` no extrae los roles correctamente.

**Depuración**: Decodifica el JWT y verifica que el campo `realm_access.roles` contiene los roles esperados (`ADMIN`, `MANAGER`, etc.).

### CORS errors en el frontend

**Síntoma**: Error en el navegador: `Access-Control-Allow-Origin`.

**Causa**: Las URLs permitidas en el backend o Keycloak no coinciden con el origen del frontend.

**Solución**:
1. En el backend (`application.yml`), verifica `cronos.cors.allowed-origins`.
2. En Keycloak, verifica `Web origins` del cliente `cronos-frontend`.
3. En desarrollo, el proxy Angular (`proxy.conf.json`) debería eliminar los problemas de CORS.

### El usuario no tiene los roles correctos

**Síntoma**: El usuario se autentica pero ve el menú limitado o recibe 403.

**Solución**:
1. Abre la consola admin de Keycloak
2. Navega a **Users** → selecciona el usuario
3. Pestaña **Role mapping** → verifica los roles asignados
4. El token nuevo reflejará los cambios (puede requerir cerrar sesión y volver a entrar)
