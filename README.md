# Orguni

Aplicación React para consultar horarios, asignaturas y recursos de la
Licenciatura en Sistemas de la UNJu.

## Desarrollo

```sh
pnpm install
pnpm dev
```

Para validar la aplicación:

```sh
pnpm lint
pnpm build
```

## Estructura

- `src/Header.jsx`: marca, navegación y enlace al plan de estudio.
- `src/components/Shortcuts.jsx`: título, parciales y acceso al plano de aulas.
- `src/components/Subjects.jsx`: tarjetas de asignaturas y enlaces de Zoom.
- `src/components/Timetable.jsx`: grilla semanal con el día actual resaltado.
- `src/components/AulasMap.jsx`: plano esquemático de las aulas.
- `src/components/*.jsx` y `src/styles/*.css`: componentes y estilos separados.
- `public/assets/`: logo, íconos y PDF del plan de estudio.
