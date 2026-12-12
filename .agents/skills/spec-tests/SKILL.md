---
name: spec-tests
description: Escribe los tests de una spec aprobada antes de implementarla (TDD, fase roja), un test por criterio de aceptación citado como [FEAT-NNN/AC-n]. Usar cuando una spec de docs/specs está en status approved y aún no tiene tests.
---

# Tests en rojo (SDD, fase 2)

En esta fase **no se modifica el código de producción**. Solo se escriben
tests que fallan porque la funcionalidad aún no existe.

## Pasos

1. **Confirma el estado.** Lee la spec completa en `docs/specs/`. Si está en
   `draft`, detente: necesita aprobación de una persona.
2. **Prepara la rama.** Revisa `git status`. Si hay cambios ajenos a esta spec,
   pregunta qué hacer con ellos antes de seguir. Trabaja en una rama
   `feat/FEAT-NNN-descripcion` (créala desde `main` si no existe).
3. **Ubica cada test** según lo que verifica:
   - Lógica pura, validación, providers en modo prototipo:
     `lib/**/<archivo>.test.ts`, junto al código.
   - Reglas de Firestore o `FirebaseProvider` contra el emulador:
     `tests/rules/firestore.rules.test.ts`.
   - Rutas de `app/api/`: la función pura que valida la entrada, en
     `lib/**` (ver skill `api-route`).
4. **Contratos primero.** Si los tests necesitan un tipo, una firma o un
   contrato que aún no existe, agrega solo la declaración, en este orden:
   tipos en `types/index.ts`, firma en `DataProvider` o en la función de
   `lib/`, con cuerpo `throw new Error("No implementado")`. Así
   `npm run typecheck` pasa sin escribir lógica.
5. **Escribe al menos un test por criterio automático**, con la cita en el
   nombre:

   ```ts
   it("[FEAT-NNN/AC-1] guarda el proyecto con la nueva opción", () => { … });
   ```

   Un test puede citar varios criterios si los cubre de verdad. Cubre el camino
   feliz y los casos de error de la spec, comprobando el tipo de error
   (`ValidationError`) o el rechazo de las reglas (`assertFails`).
6. **Confirma el rojo.** Corre `npm test` (y `npm run test:rules` si aplica).
   Cada test nuevo debe **fallar por la razón esperada** (la aserción, no un
   error de importación o de sintaxis). Si un test pasa sin implementar nada,
   no prueba el criterio: reescríbelo.
7. **Trazabilidad.** `npm run check:specs` debe pasar sin avisos para esta spec.

En Claude Code, el hook al terminar el turno acepta este estado rojo solo si
todos los tests que fallan citan specs en `approved`; cualquier otro fallo lo
bloquea. No hagas commit en rojo: el pre-commit lo impide.

## Criterio de salida

- Cada criterio no manual tiene al menos un test con `[FEAT-NNN/AC-n]`.
- Los tests nuevos fallan por la razón correcta; los existentes siguen pasando.
- `npm run lint`, `npm run typecheck` y `npm run check:specs` en verde.
