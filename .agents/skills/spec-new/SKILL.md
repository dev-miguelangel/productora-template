---
name: spec-new
description: Refina un requerimiento, idea o historia de usuario y lo convierte en una especificación técnica en docs/specs (FEAT-NNN) antes de escribir código. Usar cuando se pide agregar o cambiar comportamiento del sitio, del panel, de una ruta de app/api o del modelo de datos y todavía no existe una spec aprobada para ello.
---

# Refinar y especificar (SDD, fase 1)

No escribas código ni tests en esta fase. El resultado es solo una spec en
`draft`, que una persona revisa y aprueba.

## Paso 1: ¿ya existe?

Si la funcionalidad viene de un brief de `iadocs/ideas/` (skill
`idea-explore`), léelo: sus decisiones y riesgos aceptados ya están resueltos y
no se vuelven a discutir. Revisa `docs/specs/` por una spec que cubra el pedido. Si existe y está
`approved`, no crees otra: pasa a la skill `spec-tests`. Si está en `draft`,
complétala en vez de duplicarla.

## Paso 2: análisis del código existente

1. Lee `AGENTS.md` y `docs/specs/README.md`.
2. Ubica lo que tocaría el cambio y anota las rutas exactas:
   - datos: `types/index.ts`, `lib/data/types.ts` (`DataProvider`),
     `lib/data/validation.ts`, ambos providers, `firestore.rules`;
   - rutas de servidor: `app/api/`, `app/actions.ts`, `lib/server/`;
   - interfaz: `components/public`, `components/admin`, `components/setup` y
     el hook `lib/hooks/use-data.ts`.
3. Identifica dependencias y conflictos con la arquitectura: que funcione en
   modo prototipo y en producción, la cuota gratuita de Firebase, las reglas
   (el público nunca lee datos personales) y la compatibilidad con documentos
   ya guardados.

## Paso 3: ambigüedades

Si faltan definiciones que cambian el comportamiento (reglas de negocio,
quién puede hacerlo, qué pasa con los datos existentes, qué ve el público,
cómo se muestran los errores, límites), **detente y haz de 3 a 5 preguntas
concretas**, todas juntas, con una opción recomendada en cada una cuando la
tengas. No inventes requisitos. Si no falta nada, sigue sin preguntar.

## Paso 4: escribir la spec

1. **Número:** el mayor `FEAT-NNN` de `docs/specs/` más 1, con tres dígitos.
   Archivo: `docs/specs/FEAT-NNN-descripcion-en-kebab-case.md`.
2. **Copia `docs/specs/_template.md`** y completa cada sección:
   - Metadatos: `id` igual al prefijo del archivo, `status: draft` y `created`
     con la fecha de hoy (AAAA-MM-DD).
   - **Objetivo** en dos líneas.
   - **Criterios de aceptación** con el formato exacto
     `- **AC-n**: Dado …, cuando …, entonces ….` (el verificador lo lee). Cada
     uno es un resultado observable y verificable con un test. Incluye el camino
     feliz y **al menos dos casos de error**. Usa `(manual)` solo para lo que no
     se puede automatizar y di cómo se comprueba.
   - **Cambios en datos y contratos**: campos, valores por defecto para
     documentos anteriores e impacto en `firestore.rules` (o "Ninguno").
   - **Contratos de API**: solo si hay una ruta en `app/api/`, con método,
     entrada y cada respuesta (ver skill `api-route`). Si no, "No aplica".
     No inventes endpoints: los datos se leen y escriben con `DataProvider`.
   - **Flujo de lógica** paso a paso, con qué ocurre cuando falla cada paso.
   - **Casos borde**, incluidos los estados de carga, error y vacío de la interfaz.
   - **Archivos a impactar**: rutas exactas, marcadas (C) crear o (M) modificar.
3. Respeta el plan gratuito: nada que exija Firebase Blaze u otro servicio pago.

## Paso 5: verificar y pedir revisión

1. Corre `npm run check:specs`; debe pasar.
2. Resume la spec a la persona (objetivo, criterios, archivos a impactar y
   decisiones abiertas) y **pide que la revise**. Solo ella cambia el estado a
   `status: approved`, o te pide explícitamente que lo cambies.

## Criterio de salida

- Existe `docs/specs/FEAT-NNN-….md` en `draft`, con todas las secciones.
- `npm run check:specs` en verde.
- La persona sabe que debe aprobarla antes de seguir.
