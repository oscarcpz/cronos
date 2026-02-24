# Cronos — Control de Horas y Proyectos

PROYECTO CREADO CON CLAUDE CODE + Visual Studio Code

Aplicación web para gestionar empleados, proyectos, imputación de horas, vacaciones y facturación interna.

---

## Índice

- [Cronos — Control de Horas y Proyectos](#cronos--control-de-horas-y-proyectos)
  - [Índice](#índice)
  - [Descripción](#descripción)
  - [Stack tecnológico](#stack-tecnológico)
  - [Requisitos previos](#requisitos-previos)
  - [Inicio rápido](#inicio-rápido)
  - [Servicios y URLs](#servicios-y-urls)
  - [Roles y permisos](#roles-y-permisos)
  - [Usuarios de prueba](#usuarios-de-prueba)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Desarrollo local](#desarrollo-local)
    - [Backend (sin Docker)](#backend-sin-docker)
    - [Frontend (sin Docker)](#frontend-sin-docker)
    - [Logs de la API](#logs-de-la-api)
  - [Documentación adicional](#documentación-adicional)

---

## Descripción

Cronos es una aplicación full-stack para equipos de trabajo que necesitan:

- **Gestionar empleados**: datos personales, tarifas, historial salarial y asignaciones a proyectos.
- **Gestionar proyectos**: work orders, fechas, equipo asignado e importes de facturación.
- **Imputar horas**: registro flexible de horas trabajadas por empleado y proyecto.
- **Registrar ausencias**: vacaciones, festivos, permisos y bajas médicas.
- **Facturación**: informe de costes y márgenes por período, exportable en PDF y Excel.
- **Dashboard**: KPIs de proyectos activos, horas del mes y estado de facturación.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Backend | Java 17 + Spring Boot 3.2 |
| Frontend | Angular 17 (standalone) + Bootstrap 5 |
| Base de datos | PostgreSQL 15 |
| Autenticación | Keycloak 23 (OIDC + PKCE) |
| Logging | Log4j2 |
| Métricas | Micrometer + Actuator → Prometheus |
| Dashboards | Grafana |
| Despliegue | Docker Compose |

---

## Requisitos previos

- **Docker Desktop** 4.x o superior (con Docker Compose v2)
- Para desarrollo local adicional:
  - Java 17+
  - Maven 3.9+
  - Node.js 20+ y npm 10+
  - Angular CLI 17: `npm install -g @angular/cli@17`

---

## Inicio rápido

```bash
# 1. Clona el repositorio
git clone <url-del-repo>
cd cronos

# 2. Levanta todos los servicios
docker compose up --build -d

# 3. Espera a que Keycloak arranque (~1-2 min)
docker compose logs -f keycloak
# Busca: "Keycloak 23.x.x on JVM ... started in"

# 4. Abre la aplicación
open http://localhost:4200
```

La primera vez que accedas, serás redirigido a Keycloak para autenticarte.
Usa cualquiera de los [usuarios de prueba](#usuarios-de-prueba).

---

## Servicios y URLs

| Servicio | URL | Descripción |
|---|---|---|
| Frontend (Angular) | http://localhost:4200 | Aplicación web principal |
| Backend (API) | http://localhost:8090 | API REST Spring Boot |
| API Health | http://localhost:8090/actuator/health | Estado de salud de la API |
| Keycloak Admin | http://localhost:8080 | Consola de administración de Keycloak |
| Prometheus | http://localhost:9090 | Métricas recopiladas |
| Grafana | http://localhost:3000 | Dashboards de monitorización |

> **Credenciales Grafana**: admin / admin (cambiar en primer inicio)
> **Credenciales Keycloak Admin**: admin / admin (ver [docs/keycloak-setup.md](docs/keycloak-setup.md))

---

## Roles y permisos

| Rol | Descripción | Accesos principales |
|---|---|---|
| `ADMIN` | Administrador total | Todo: CRUD empleados, proyectos, facturación, configuración |
| `MANAGER` | Manager / Responsable | Gestión de proyectos y equipos, reportes de facturación |
| `EMPLEADO` | Empleado estándar | Imputar horas propias, registrar vacaciones propias |
| `FINANCIERO` | Financiero / Contabilidad | Ver datos económicos, generar informes de facturación |

---

## Usuarios de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | ADMIN |
| `manager` | `manager123` | MANAGER |
| `empleado` | `empleado123` | EMPLEADO |
| `financiero` | `financiero123` | FINANCIERO |

---

## Estructura del proyecto

```
cronos/
├── backend/
│   └── cronos-api/                    # Spring Boot 3.2
│       ├── src/main/java/com/cronos/
│       │   ├── config/                # SecurityConfig, KeycloakRoleConverter
│       │   ├── controller/            # REST controllers
│       │   ├── service/               # Lógica de negocio
│       │   ├── repository/            # JPA repositories
│       │   ├── model/                 # Entidades JPA + enums
│       │   ├── dto/                   # Request/Response DTOs
│       │   ├── mapper/                # MapStruct mappers
│       │   └── exception/             # GlobalExceptionHandler
│       ├── src/main/resources/
│       │   ├── application.yml
│       │   ├── log4j2.xml
│       │   └── db/migration/          # Flyway V1-V7
│       ├── pom.xml
│       └── Dockerfile
├── frontend/
│   └── cronos-ui/                     # Angular 17 standalone
│       ├── src/app/
│       │   ├── core/                  # Auth, interceptors, guards, services
│       │   ├── layout/                # Shell, sidebar, topbar
│       │   └── features/
│       │       ├── dashboard/
│       │       ├── employees/
│       │       ├── projects/
│       │       ├── time-tracking/
│       │       ├── vacations/
│       │       └── reports/
│       ├── nginx.conf
│       └── Dockerfile
├── infrastructure/
│   ├── keycloak/realm-export.json     # Realm "cronos" pre-configurado
│   ├── postgres/init.sql              # Script init de bases de datos
│   ├── prometheus/prometheus.yml
│   └── grafana/provisioning/
├── docs/
│   ├── keycloak-setup.md              # Guía de configuración Keycloak
│   └── PROMPT_HISTORY.md             # Historial de prompts
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Desarrollo local

### Backend (sin Docker)

```bash
cd backend/cronos-api

# Requiere PostgreSQL y Keycloak corriendo (puedes levantarlos solo con Docker)
docker compose up -d postgres keycloak

# Compila y ejecuta
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Variables de entorno necesarias (o configura en `application.yml`):
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cronos
DB_USER=cronos
DB_PASSWORD=cronos
KEYCLOAK_URL=http://localhost:8080
```

### Frontend (sin Docker)

```bash
cd frontend/cronos-ui

npm install

# Servidor de desarrollo con proxy al backend
npm start
# → http://localhost:4200 (proxy hacia http://localhost:8090)
```

### Logs de la API

Los logs se escriben en `backend/cronos-api/logs/`:
- `cronos.log` — Log general de la aplicación
- `cronos-security.log` — Eventos de seguridad Spring

---

## Documentación adicional

- [Configuración de Keycloak](docs/keycloak-setup.md) — Acceso admin, realm, usuarios, producción
- [Historial de prompts](docs/PROMPT_HISTORY.md) — Registro de instrucciones del proyecto
