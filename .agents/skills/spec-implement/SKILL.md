---
name: spec-implement
description: Implementa una spec aprobada cuyos tests ya existen y fallan (TDD, fases verde y refactor), de los datos y rutas hacia la interfaz, hasta que npm run verify pase, la spec quede en status implemented y se entregue un resumen para code review. Usar después de spec-tests.
---

# Implementar (SDD, fases verde, refactor y entrega)

## Antes de empezar

- Lee la spec completa. Debe estar en `approved` y sus tests deben existir y
  fallar (skill `spec-tests`). Si no hay tests, vuelve a `spec-tests`.
- Trabaja en la rama `feat/FEAT-NNN-…` que creó `spec-tests`.
- La sección "Archivos a impactar" de la spec es el plan aprobado. Si necesitas
  tocar archivos que no están ahí, o el cambio resulta distinto de lo
  especificado, detente y pide aprobación antes de seguir (`AGENTS.md`).

## Paso 1: verde, de los datos hacia la interfaz

Escribe el código mínimo para que pasen los tests, en este orden, y corre los
tests al terminar cada capa:

1. **Datos y validación.** Si cambian tipos, validación, providers o
   `firestore.rules`, sigue la skill `firestore-change`. Lo que funcione en
   `FirebaseProvider` debe funcionar igual en `DemoProvider`, y al revés.
2. **Rutas de servidor.** Si la spec tiene "Contratos de API", sigue la skill
   `api-route`. Cada respuesta debe coincidir con el contrato.
3. **Interfaz**, si aplica. Conecta los componentes con `useData`
   (`lib/hooks/use-data.ts`) o con el provider, y cubre los tres estados:
   - **carga**: indicador mientras `loading` es verdadero, sin saltos de diseño;
   - **error**: mensaje de `friendlyError` (`lib/errors.ts`) y, si tiene
     sentido, una acción para reintentar (`reload`);
   - **vacío**: un texto que explique qué hacer cuando no hay datos.
   Las acciones del panel informan el resultado con el toast de
   `components/ui/toast.tsx`. Revisa la vista en celular.

No agregues comportamiento que la spec no pida.

## Paso 2: guardrails

- Sin `any`; usa `unknown` y estrecha el tipo.
- Toda escritura pasa por `lib/data/validation.ts`; los errores para el usuario
  son `ValidationError` y se muestran con `friendlyError`.
- Sin `catch` vacíos. Archivos en kebab-case, imports con `@/`, textos en español.
- **No cambies los tests para que pasen.** Si un test resulta incorrecto,
  detente y explica por qué: corregirlo exige actualizar también la spec y
  avisar a la persona.

## Paso 3: refactor y autoverificación

1. Con todo en verde, simplifica y elimina duplicación sin cambiar
   comportamiento.
2. Corre `npm run verify` (lint, tipos, tests y `check:specs`) y, si tocaste
   reglas o `FirebaseProvider`, `npm run test:rules`. Si algo falla, lee el
   log, corrige la causa (nunca desactives una regla ni un test) y vuelve a
   correrlo hasta que todo esté en verde.

## Paso 4: revisión

Si tienes el subagente `spec-reviewer` (Claude Code), pídele que compare el
cambio con la spec y corrige lo que encuentre. Si no lo tienes, haz tú esa
revisión: ¿cada test prueba de verdad su criterio?, ¿hay cambios fuera del
alcance?

Comprueba los criterios `(manual)` como indica la spec (por ejemplo, con
`npm run dev` en modo prototipo).

## Paso 5: cerrar la spec

1. Cambia `status: implemented` y completa "Notas de implementación" con las
   decisiones y las desviaciones respecto a la spec, con su motivo.
2. Corre `npm run verify` otra vez: ahora falla si algún criterio automático
   quedó sin test.

## Paso 6: entrega para code review

Presenta a la persona un resumen con:

- **Archivos** creados y modificados, comparados con "Archivos a impactar".
- **Desviaciones** respecto a la spec, o "ninguna".
- **Verificación**: resultado de `verify` y de `test:rules`, si aplica.
- **Cómo probarlo a mano**: pasos breves (ruta, datos de ejemplo, qué mirar),
  incluidos los criterios `(manual)` y su resultado.
- **Pendientes** o riesgos que quedaron fuera.

No hagas commit, push ni merge si la persona no lo pide.

## Criterio de salida

- `npm run verify` en verde con la spec en `implemented`.
- `npm run test:rules` en verde, si aplica.
- Resumen de entrega presentado.
