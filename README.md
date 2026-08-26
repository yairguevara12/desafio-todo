# desafio-todo

Aplicación de tareas con:

- Backend API en **Laravel**
- Frontend móvil/web en **Ionic Angular**
- Autenticación con **JWT**
- Persistencia principal en **MariaDB**
- Persistencia local/offline en **SQLite**
- Flujo de **sincronización offline**

## Estructura

- `/backend`: API (Laravel) con autenticación JWT, CRUD de tareas y endpoint de sincronización.
- `/frontend`: servicios Angular/Ionic para autenticación, cache local SQLite y sincronización.

## Flujo de sincronización offline

1. El cliente guarda cambios localmente en SQLite con estado `pending_sync`.
2. Cuando hay conectividad, envía los cambios al endpoint `/api/sync`.
3. El backend aplica cambios por usuario y devuelve el estado canónico de tareas.
4. El cliente reemplaza/actualiza su estado local y limpia la cola pendiente.