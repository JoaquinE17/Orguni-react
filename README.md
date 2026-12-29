# Orguni

Aplicación para consultar y editar horarios, asignaturas y recursos de la
Licenciatura en Sistemas de la UNJu.

## Estructura

- `frontend/`: aplicación React, recursos estáticos y configuración de Vite.
- `backend/`: API Python y validación de los datos.

## Desarrollo

Instala las dependencias una vez desde la raíz del proyecto:

```sh
pnpm install
```

Abre dos terminales en la raíz. En la primera inicia la API:

```sh
pnpm backend
```

En la segunda inicia la interfaz:

```sh
pnpm dev
```

En Windows PowerShell, si `pnpm` está bloqueado por la política de ejecución,
usa `pnpm.cmd` en esos mismos comandos.

La API solo usa la biblioteca estándar de Python. La personalización se guarda
en SQLite en `backend/data/orguni.sqlite3` y persiste al reiniciar el backend.
La base de datos y su carpeta se crean automáticamente al iniciar la API. Para
usar otra ubicación, define la variable de entorno `ORGUNI_DATABASE`.

## Validación

Desde la raíz del proyecto:

```sh
pnpm lint
pnpm build
pnpm test:backend
```
