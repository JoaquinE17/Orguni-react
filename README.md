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

## Publicar en Vercel

El archivo `vercel.json` configura Vercel para instalar el workspace, compilar
el frontend y publicar `frontend/dist`. Importa el repositorio en Vercel dejando
la raíz del proyecto en la raíz del repositorio.

Si el proyecto de Vercel tiene `frontend` como **Root Directory**, usa
`frontend/vercel.json`: el directorio de salida para esa configuración es
`dist` (relativo a `frontend`).

La API Python debe alojarse por separado: Vercel publica aquí solo el frontend,
y el SQLite local no es almacenamiento persistente en funciones serverless. En
Vercel, configura `VITE_API_BASE_URL` con la URL pública de la API (sin una
barra final). En el servicio de la API configura `ORGUNI_CORS_ORIGINS` con el
origen exacto de la aplicación Vercel, por ejemplo
`https://orguni.vercel.app`; para varios orígenes, sepáralos con comas. Usa una
base de datos persistente para la API en producción.

Para desarrollo local, copia `frontend/.env.example` como `frontend/.env.local`
y deja `VITE_API_BASE_URL` vacío para que Vite dirija `/api` al backend local.

## Validación

Desde la raíz del proyecto:

```sh
pnpm lint
pnpm build
pnpm test:backend
```
