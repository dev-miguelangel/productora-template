---
name: spec-implement
description: Implementa una spec aprobada cuyos tests ya existen y fallan (TDD, fases verde y refactor), hasta que npm run verify pase y la spec quede en status implemented. Usar después de spec-tests.
---

# Implementar (SDD, fases verde y refactor)

## Antes de empezar

- La spec está en `approved` y sus tests existen y fallan (skill `spec-tests`).
- Si el cambio toca más de 2 archivos o lógica de negocio, presenta el plan
  (archivos, contratos, casos borde) y espera aprobación, como pide `AGENTS.md`.
- Si el cambio toca tipos, validación, providers o `firestore.rules`, sigue
  además la skill `firestore-change`.

## Pasos

1. **Verde.** Escribe el código mínimo para que pasen los tests de la spec.
   No agregues comportamiento que la spec no pida.
2. **Ambos modos.** Lo que funcione en `FirebaseProvider` debe funcionar igual en
   `DemoProvider`, y al revés.
3. **Guardrails** (`AGENTS.md`):
   - Sin `any`; usa `unknown` y estrecha el tipo.
   - Toda escritura pasa por `lib/data/validation.ts`; los errores para el
     usuario son `ValidationError` y se muestran con `friendlyError`.
   - Sin `catch` vacíos.
   - Archivos en kebab-case, imports con `@/`, textos en español.
4. **No cambies los tests para que pasen.** Si un test resulta incorrecto, detente
   y explica por qué. Corregirlo exige actualizar también la spec y avisar a la
   persona.
5. **Refactor.** Con todo en verde, simplifica y elimina duplicación sin cambiar
   comportamiento. Vuelve a correr los tests.
6. **Revisión.** Si tienes el subagente `spec-reviewer` (Claude Code), pídele que
   compare el cambio con la spec y corrige lo que encuentre. Si no, haz tú esa
   revisión: cada criterio, ¿lo prueba de verdad su test? ¿Hay cambios fuera
   del alcance?
7. **Criterios manuales.** Comprueba los `(manual)` como indica la spec (por
   ejemplo con `npm run dev`) e informa el resultado a la persona.
8. **Cierra la spec.** Cambia `status: implemented` y corre `npm run verify`.
   Si tocaste reglas o `FirebaseProvider`, corre también `npm run test:rules`.
   Agrega a "Notas de implementación" los archivos tocados y las decisiones.

## Criterio de salida

- `npm run verify` en verde con la spec en `implemented` (el verificador falla
  si algún criterio automático quedó sin test).
- `npm run test:rules` en verde si aplica.
- Resumen a la persona: qué cambió, criterios manuales comprobados y lo que
  quedó pendiente.
