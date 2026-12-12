---
id: FEAT-NNN
title: Título corto de la funcionalidad
status: draft
created: AAAA-MM-DD
---

# FEAT-NNN: Título corto de la funcionalidad

## Contexto

Qué problema resuelve y para quién (visitante del sitio, administrador de la
productora o quien despliega el template). Por qué ahora.

## Alcance

- Qué incluye.

### Fuera de alcance

- Qué no incluye, aunque esté relacionado.

## Criterios de aceptación

Cada criterio debe poder verificarse con un test. Usa `(manual)` solo cuando no
sea posible, e indica cómo se comprueba.

- **AC-1**: Dado <contexto>, cuando <acción>, entonces <resultado observable>.
- **AC-2**: Dado <contexto>, cuando <entrada inválida>, entonces <error esperado>.
- **AC-3**: Dado <contexto>, cuando <otro caso de error>, entonces <error esperado>.

## Modo prototipo y producción

Cómo se comporta en `DemoProvider` (localStorage) y en `FirebaseProvider`
(Firestore). Ambos deben cumplir los mismos criterios.

## Cambios en datos y contratos

- `types/index.ts`: tipos nuevos o modificados.
- `DataProvider` (`lib/data/types.ts`): métodos nuevos o modificados.
- `lib/data/validation.ts`: validación y `LIMITS`.
- Firestore: documentos y campos. Compatibilidad con documentos anteriores.
- `firestore.rules`: qué cambia y quién puede leer o escribir. Si cambia, la
  nota de versión debe pedir a las copias que publiquen las reglas otra vez.

Escribe "Ninguno" si no aplica.

## Casos borde

- Datos antiguos sin el campo nuevo.
- Usuario sin permisos o sin conexión.
- Límites de tamaño y cuota gratuita de Firebase.

## Notas de implementación

Archivos que probablemente cambian y decisiones tomadas durante la revisión.
