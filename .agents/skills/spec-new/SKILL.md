---
name: spec-new
description: Crea la especificación de una funcionalidad nueva en docs/specs (FEAT-NNN) antes de escribir código. Usar cuando se pide agregar o cambiar comportamiento del sitio, del panel o del modelo de datos y todavía no existe una spec aprobada para ello.
---

# Especificar una funcionalidad (SDD, fase 1)

No escribas código ni tests en esta fase. El resultado es solo una spec en
`draft`, que una persona revisa y aprueba.

## Pasos

1. **Busca si ya existe.** Revisa `docs/specs/` por una spec que cubra el pedido.
   Si existe y está `approved`, no crees otra: pasa a la skill `spec-tests`.
2. **Entiende el contexto.** Lee `AGENTS.md`, `docs/specs/README.md` y el código
   que tocaría el cambio (`types/index.ts`, `lib/data/types.ts`,
   `lib/data/validation.ts`, `firestore.rules`, los componentes involucrados).
3. **Aclara antes de escribir.** Si falta información que cambia el
   comportamiento (quién lo usa, qué pasa con los datos existentes, qué se
   muestra al público), pregunta. No inventes requisitos.
4. **Elige el número.** Toma el mayor `FEAT-NNN` de `docs/specs/` y súmale 1,
   con tres dígitos. Nombre del archivo: `FEAT-NNN-descripcion-en-kebab-case.md`.
5. **Copia `docs/specs/_template.md`** y complétalo:
   - Metadatos: `id` igual al prefijo del archivo, `status: draft`,
     `created` con la fecha de hoy (AAAA-MM-DD).
   - Criterios de aceptación con el formato exacto
     `- **AC-n**: Dado …, cuando …, entonces ….` Cada uno describe un resultado
     observable y verificable con un test. Incluye el camino feliz y **al menos
     dos casos de error**.
   - Marca `(manual)` solo lo que no se puede automatizar y di cómo se comprueba.
   - Completa "Modo prototipo y producción": el comportamiento debe ser el mismo
     en `DemoProvider` y en `FirebaseProvider`.
   - Si cambian datos o reglas, detalla los campos, la compatibilidad con
     documentos anteriores y el impacto en `firestore.rules`.
   - Recuerda el plan gratuito: nada que exija Firebase Blaze u otro servicio pago.
6. **Verifica:** `npm run check:specs` debe pasar.
7. **Pide la aprobación.** Resume la spec a la persona y espera que cambie
   `status: approved` o te pida cambiarlo. No lo apruebes por tu cuenta.

## Criterio de salida

- Existe `docs/specs/FEAT-NNN-….md` en `draft` con criterios testeables.
- `npm run check:specs` en verde.
- La persona sabe que debe aprobarla antes de seguir.
