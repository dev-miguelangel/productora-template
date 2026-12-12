---
id: FEAT-001
title: Proyectos visibles u ocultos
status: implemented
created: 2026-12-02
---

# FEAT-001: Proyectos visibles u ocultos

> Spec retroactiva: documenta una funcionalidad que ya existía antes de
> adoptar el flujo SDD (commit `54157fe`) y sirve de ejemplo del formato.

## Contexto

El administrador quiere retirar un trabajo del sitio (por ejemplo, mientras el
cliente lo aprueba) sin perderlo. Borrarlo obliga a cargarlo de nuevo después.

## Alcance

- Un campo `visible` en cada proyecto, editable desde la lista y el formulario
  del panel.
- El público no ve ni puede abrir los proyectos ocultos.

### Fuera de alcance

- Publicación programada por fecha.
- Proyectos visibles solo para algunos visitantes.

## Criterios de aceptación

- **AC-1**: Dado un proyecto guardado con `visible: false`, cuando se normaliza,
  entonces sigue oculto; y dado un proyecto antiguo sin el campo, entonces se
  trata como visible.
- **AC-2**: Dado un proyecto visible y uno oculto, cuando el público lista los
  proyectos, entonces solo recibe el visible.
- **AC-3**: Dado un proyecto oculto, cuando el público lo pide por enlace directo
  o con una consulta sin filtrar por `visible`, entonces Firestore lo rechaza.
- **AC-4**: Dado un administrador, cuando lista los proyectos con
  `includeHidden`, entonces recibe todos y puede volver a mostrar uno oculto.
- **AC-5**: Dado un administrador, cuando guarda `visible` con un valor que no
  es booleano, entonces Firestore rechaza la escritura.
- **AC-6** (manual): En la lista del panel, un proyecto oculto se ve atenuado,
  con la etiqueta "Oculto", y el botón del ojo alterna su estado. Se comprueba
  en `/admin/projects` en modo prototipo.

## Modo prototipo y producción

`DemoProvider.listProjects` filtra en memoria. `FirebaseProvider.listProjects`
consulta `where("visible", "==", true)`, porque las reglas rechazan una consulta
pública que podría devolver proyectos ocultos.

## Cambios en datos y contratos

- `types/index.ts`: `Project.visible: boolean`.
- `DataProvider.listProjects(options?: { includeHidden?: boolean })`.
- `lib/data/validation.ts`: `visible` es `true` salvo que valga `false`.
- `firestore.rules`: `visible` opcional y booleano. El público lee solo los
  visibles, por `get` y por `list`; el admin lee todo.

## Casos borde

- Proyectos creados antes de la funcionalidad, sin el campo: son visibles
  (AC-1, y en las reglas `get('visible', true)`).
- Ordenar en memoria en Firestore evita un índice compuesto `visible + order`.
- Un proyecto oculto elegido como showreel no se muestra: la portada usa el primer video destacado, o cualquier video.

## Notas de implementación

Archivos: `types/index.ts`, `lib/data/*`, `firestore.rules`,
`components/admin/project-list.tsx`, `components/admin/project-form.tsx`.
