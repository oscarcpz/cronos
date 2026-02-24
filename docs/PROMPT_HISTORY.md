# Historial de Prompts - Cronos

Este fichero registra el historial de prompts e instrucciones que han dado forma a la aplicación Cronos.

---

## Prompt 1 - Especificación inicial (2026-02-23)

### Solicitud original

```
Quiero que me hagas una aplicación completa llamada Cronos.

- Empleados:
  - nombre, apellidos, proyectos en los que ha participado (actuales e históricos),
    vacaciones registradas, fechas de baja médica, fecha de alta en la empresa,
    fecha de baja en la empresa, tarifa diaria, coste empresa, salario anual, plus
  - histórico de cambios salariales
  - proyectos en los que ha trabajado
  - horas imputadas por proyecto

- Proyectos:
  - nombre, descripción, empleados asignados, work order, fecha de inicio, fecha de fin,
    importe de facturación (para proyectos cerrados)

- Control de facturación:
  - vacaciones mensuales
  - horas por proyecto × tarifas diarias

- Dashboards:
  - progreso de proyectos
  - facturación
  - coste-beneficio

Stack técnico:
  - Backend: Java con Spring Boot
  - Logging: Log4j
  - Métricas: Micrometer + Actuator → Prometheus
  - Separación MVC
  - Frontend: Angular con UI limpia
  - Docker (contenedores)
  - Auth: Keycloak (con documentación)
  - BD: PostgreSQL

Requisitos adicionales:
  - Crea un fichero markdown con el prompt que te he pasado y se vaya ampliando
    con las próximas indicaciones que te de (PROMPT_HISTORY.md)
  - Crea un fichero markdown con los pasos para configurar Keycloak (keycloak-setup.md)
  - Hazme todas las preguntas necesarias antes de empezar a crear código
```

### Preguntas y respuestas de clarificación

| Pregunta | Respuesta |
|---|---|
| ¿Qué roles de usuario necesitas? | ADMIN, MANAGER, EMPLEADO, FINANCIERO (los cuatro) |
| ¿Cómo funciona la imputación de horas? | Libre (cualquier rango de fechas) |
| ¿Flujo de aprobación de vacaciones? | Registro directo (sin aprobación) |
| ¿Idioma de la interfaz? | Solo español |
| ¿Formatos de exportación? | Excel/CSV + PDF |
| ¿Tipo de despliegue? | Docker Compose (local/servidor) |
| ¿Facturación automática o manual? | Manual, bajo demanda |
| ¿Moneda? | Euro (€) |

### Resultado

Aplicación Cronos completa generada con:
- 6 servicios Docker (postgres, keycloak, cronos-api, cronos-ui, prometheus, grafana)
- Backend Spring Boot 3.2 con arquitectura MVC completa
- Frontend Angular 17 standalone con 6 módulos funcionales
- Realm Keycloak pre-configurado con 4 roles y usuarios de prueba
- 7 migraciones Flyway para el esquema PostgreSQL
- Documentación: `keycloak-setup.md`, `README.md`, `PROMPT_HISTORY.md`

---

## Prompt 2 - Módulo de administración y parámetros configurables (2026-02-24)

### Prompt 2 — Solicitud original

```text
Crea un apartado de administración en la web donde pueda meter parámetros de
configuración de la aplicación. Los iré incluyendo según vea necesidades de
funcionalidad. Por ejemplo, el primer parámetro que quiero que sea configurable
desde la web es la constante por la que se debe calcular el coste de empresa.
El coste de empresa por defecto es 1,32 multiplicado por el salario bruto anual.
Quiero que en la página de crear nuevo empleado, el coste de empresa se calcule
automáticamente en función del salario bruto y el factor multiplicador 1,32
(que podré cambiar en el apartado de configuración). También quiero que la tarifa
diaria se pueda calcular automáticamente. Tarifa diaria = Coste de empresa / 221.
Siendo 221 los días laborales de un año (este valor también quiero que sea
modificable). Para cada empleado quiero que me devuelvas también el margen de
beneficio que tiene la empresa. Cuando termines, incluye este prompt en la
documentación de PROMPT_HISTORY.md.
```

### Prompt 2 — Resultado

**Backend:**

- Migración V9: tabla `app_config` (clave/valor) con valores iniciales
  - `empresa.factor_coste` = 1.32
  - `empresa.dias_laborales` = 221
- Entidad `AppConfig`, repositorio, DTOs (`AppConfigResponse`, `AppConfigRequest`)
- `AppConfigService`: `findAll()`, `update()`, `getDecimalValue(key, default)`
- `AppConfigController`: `GET /api/config`, `PUT /api/config/{key}` — solo ADMIN
- `EmployeeResponse`: nuevos campos `profitMarginAmount` y `profitMarginPct`
- `EmployeeService`: enriquece cada respuesta con margen = `tarifa_diaria × dias_laborales - coste_empresa`
- `SecurityConfig`: regla `requestMatchers("/api/config/**").hasRole("ADMIN")`

**Frontend:**

- Modelo `AppConfigItem` + `AppConfigRequest` en `core/models/app-config.model.ts`
- `ConfigService` en `core/services/config.service.ts`
- Feature `features/admin/`: `admin.routes.ts` + `config.component.ts` (tabla editable)
- `app.routes.ts`: ruta `/admin` con `roleGuard(['ADMIN'])`
- `sidebar.component.ts`: ítem "Administración" visible solo para ADMIN
- `employee-list.component.ts`: columnas "Margen anual" y "Margen %" con color verde/rojo
- `employee-form.component.ts`: auto-cálculo reactivo con debounce 300 ms
  - `annualSalary` → `companyCost = salary × factor_coste`
  - `companyCost` → `dailyRate = companyCost / dias_laborales`
  - Los campos permanecen editables (el usuario puede sobrescribir el valor sugerido)

---

*Añade aquí los siguientes prompts a medida que vayas dando nuevas instrucciones.*
