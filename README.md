# Desafío Todo

Aplicación full-stack de gestión de tareas con API backend desarrollada en Laravel y cliente multiplataforma desarrollado en Ionic Angular, con soporte para navegador web y aplicación móvil Android offline-first con sincronización automática.

## Funcionalidades principales

- **Registro de usuarios**: Creación de cuentas con validación de correo único y encriptación de contraseña.
- **Autenticación con JWT**: Emisión y validación de tokens JSON Web Token para asegurar los endpoints de la API.
- **Gestión completa de tareas**: Creación, consulta, modificación, cambio de estado (completada/pendiente) y eliminación física de tareas.
- **Aplicación Web**: Interfaz web moderna, adaptable y responsive.
- **Aplicación Móvil Android Offline-First**: Almacenamiento local mediante SQLite y cola de operaciones offline que se sincroniza automáticamente con el servidor al detectar conexión a internet.

## Tecnologías principales

- **Backend**: PHP 8.4, Laravel 12, MariaDB / MySQL.
- **Cliente Web y Móvil**: Ionic 9, Angular 22, TypeScript.
- **Contenedor Móvil y Persistencia Local**: Capacitor 8, SQLite (`@capacitor-community/sqlite`), Capacitor Preferences (`@capacitor/preferences`).

## Estructura del proyecto

```text
desafio-todo/
├── backend/
└── client/
```

## Requisitos previos

- **PHP**: ^8.2 (desarrollado y probado con PHP 8.4).
- **Composer**: ^2.0.
- **Node.js**: ^20.0.0.
- **npm**: ^10.0.0.
- **Base de datos**: MariaDB 10.4+ o MySQL 8.0+.
- **Android Studio / Android SDK**: Requerido únicamente para compilar la aplicación nativa de Android (con Java 21+ JDK/JBR configurado).

## Instalación y configuración del Backend

1. Ingresar al directorio del backend:

   ```bash
   cd backend
   ```

2. Instalar las dependencias de PHP:

   ```bash
   composer install
   ```

3. Crear el archivo de variables de entorno a partir del archivo de ejemplo:

   ```bash
   cp .env.example .env
   ```

4. Generar la clave de la aplicación:

   ```bash
   php artisan key:generate
   ```

5. Crear una base de datos vacía en MariaDB/MySQL (por ejemplo, llamada `todo_app`).

6. Configurar las variables de conexión a la base de datos y la clave secreta de JWT en el archivo `.env`:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=todo_app
   DB_USERNAME=root
   DB_PASSWORD=tu_contrasena_mysql

   JWT_SECRET=tu_clave_secreta_jwt_de_ejemplo_aqui
   JWT_TTL=60
   ```

7. Ejecutar las migraciones para crear las tablas necesarias (`usuarios` y `tareas`):

   ```bash
   php artisan migrate
   ```

8. Iniciar el servidor de desarrollo escuchando en todas las interfaces de red:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

## Instalación y ejecución del Cliente Web

1. En una nueva terminal, ingresar al directorio del cliente:

   ```bash
   cd client
   ```

2. Instalar las dependencias de Node.js:

   ```bash
   npm install
   ```

3. Iniciar el servidor de desarrollo del cliente web:

   ```bash
   npm start
   ```

4. Abrir el navegador en `http://localhost:4200` o `http://localhost:8100`.

## Compilación de la Aplicación Android (APK)

1. Compilar el paquete de producción de la aplicación web:

   ```bash
   npm run build
   ```

2. Sincronizar el proyecto web compilado con la plataforma Android nativa:

   ```bash
   npx cap sync android
   ```

3. Compilar el paquete APK en modo depuración (Debug APK):

   ```bash
   cd android
   ./gradlew assembleDebug
   ```

   *(En sistemas Windows se puede ejecutar `gradlew.bat assembleDebug`)*

4. El paquete APK generado estará disponible en:
   `client/android/app/build/outputs/apk/debug/app-debug.apk`
