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

La API requiere PostgreSQL. Instala el driver con
`pip install -r backend/requirements.txt` y define `DATABASE_URL` en `.env`
(o directamente en el entorno del backend) con la cadena de conexión de tu
servidor PostgreSQL. El archivo `.env` se carga al iniciar el backend y está
ignorado por Git; no subas credenciales al repositorio. Al iniciar, la API crea
las tablas definidas en `backend/schema.sql` si aún no existen.

La conexión a la base de datos se realiza solo desde Python en el backend; no
se envía la cadena de conexión al frontend. En producción, configura
`DATABASE_URL` como variable privada del servicio que aloja la API.

## Publicar en Vercel

El archivo `vercel.json` configura Vercel para instalar el workspace, compilar
el frontend y publicar `frontend/dist`. Importa el repositorio en Vercel dejando
la raíz del proyecto en la raíz del repositorio.

Si el proyecto de Vercel tiene `frontend` como **Root Directory**, usa
`frontend/vercel.json`: el directorio de salida para esa configuración es
`dist` (relativo a `frontend`).

La API Python debe alojarse por separado: Vercel publica aquí solo el frontend.
En Vercel, configura `VITE_API_BASE_URL` con la URL pública de la API (sin una
barra final). En el servicio de la API configura `ORGUNI_CORS_ORIGINS` con el
origen exacto de la aplicación Vercel, por ejemplo
`https://orguni.vercel.app`; para varios orígenes, sepáralos con comas. Configura
`DATABASE_URL` en ese servicio para conectar la API con PostgreSQL.

Para desarrollo local, copia `frontend/.env.example` como `frontend/.env.local`
y deja `VITE_API_BASE_URL` vacío para que Vite dirija `/api` al backend local.

## Validación

Desde la raíz del proyecto:

```sh
pnpm lint
pnpm build
pnpm test:backend
```

Las pruebas de integración del backend usan PostgreSQL. Define
`TEST_DATABASE_URL` con una base de datos de prueba dedicada antes de ejecutar
`pnpm test:backend`; la suite crea las tablas y limpia sus datos en cada prueba.
