---
name: firestore-change
description: Procedimiento para cambiar el modelo de datos de este proyecto (tipos, validación, DataProvider, providers demo y Firebase, firestore.rules y sus tests) sin que se desincronicen. Usar siempre que un cambio agregue o modifique campos, colecciones, límites o permisos de Firestore.
---

# Cambiar el modelo de datos

La app tiene cuatro lugares que deben decir lo mismo. Si cambias uno y no los
otros, el panel guarda datos que las reglas rechazan, o al revés.

## Orden de los cambios

1. **Tipos** – `types/index.ts`. Los campos nuevos de un documento existente
   deben ser **opcionales al leer**: hay documentos guardados sin ese campo.
2. **Contrato** – `lib/data/types.ts` (`DataProvider`), si cambian los métodos.
3. **Validación** – `lib/data/validation.ts`:
   - Normaliza el campo en `normalizeProject`, `normalizeSettings` o
     `normalizeMessage`, con un valor por defecto para datos antiguos.
   - Agrega los límites a `LIMITS`. Lanza `ValidationError` con un mensaje en
     español apto para el usuario.
4. **Providers** – `lib/data/demo-provider.ts` y `lib/data/firebase-provider.ts`:
   mismo comportamiento en ambos, incluido el valor por defecto al leer.
5. **Reglas** – `firestore.rules` (fuente única):
   - Actualiza el comentario "Assumed Data Model" del inicio.
   - Agrega el campo a `hasAll`/`hasOnly` y valida tipo y tamaño con los mismos
     números que `LIMITS`. Usa `d.get('campo', valorPorDefecto)` para campos
     opcionales.
   - Mantén el principio de mínimo privilegio: el público solo lee lo que debe
     ver, y nunca lee datos personales (`messages`).
   - Nunca edites `lib/setup/firestore-rules.ts` a mano: corre `npm run sync:rules`.
6. **Datos de ejemplo** – `lib/demo/seed.ts`, si el modo prototipo debe mostrar
   el campo.
7. **Tests**:
   - Unitarios de validación en `lib/data/validation.test.ts`.
   - Reglas en `tests/rules/firestore.rules.test.ts`: un caso permitido y al
     menos dos rechazados (tipo incorrecto, tamaño fuera de límite, usuario sin
     permiso). Usan el mismo `FirebaseProvider` que la app.
   - Cita los criterios de la spec en el nombre: `[FEAT-NNN/AC-n]`.
8. **Documentación** – actualiza la tabla "Modelo de datos" de `DESARROLLO.md`.
   Si cambiaron las reglas, la nota de versión debe decir que las copias del
   template tienen que publicarlas otra vez.

## Restricciones

- Plan gratuito de Firebase: sin Firebase Storage ni Cloud Functions; evita
  escrituras públicas nuevas, porque gastan la cuota diaria.
- Las reglas no pueden recorrer listas: valida cada elemento en
  `validation.ts` y limita la escritura de la lista a administradores.

## Criterio de salida

- `npm run sync:rules` ejecutado.
- `npm run verify` y `npm run test:rules` en verde.
- `DESARROLLO.md` actualizado.
