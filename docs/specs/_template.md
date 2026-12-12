---
id: FEAT-NNN
title: Título corto de la funcionalidad
status: draft
created: AAAA-MM-DD
---

# FEAT-NNN: Título corto de la funcionalidad

## Objetivo

Resumen técnico en dos líneas: qué cambia y para quién (visitante del sitio,
administrador de la productora o quien despliega el template).

## Contexto

Qué problema resuelve y por qué ahora.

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

## Contratos de API

Solo si se crea o cambia una ruta en `app/api/` (skill `api-route`). Si no,
escribe "No aplica".

| Método y ruta | Entrada | Respuestas |
|---|---|---|
| `POST /api/...` | `{ campo: string (1..100) }` | `200 { ok: true, … }` · `400` entrada inválida · `404` no disponible en este modo · `502` falla un servicio externo |

## Flujo de lógica

Paso a paso de lo que ocurre, desde la acción del usuario hasta el dato
guardado o mostrado, y qué pasa cuando falla cada paso.

1. …

## Casos borde

- Datos antiguos sin el campo nuevo.
- Usuario sin permisos o sin conexión.
- Límites de tamaño y cuota gratuita de Firebase.
- Interfaz: estados de carga, error y lista vacía.

## Archivos a impactar

Rutas exactas de los archivos que se crean (C) o modifican (M). Sirve como el
plan que pide `AGENTS.md` antes de cambiar más de dos archivos.

- (M) `ruta/al/archivo.ts`: qué cambia.

## Notas de implementación

Se completa al cerrar la spec: decisiones tomadas y **desviaciones** respecto a
lo especificado, con su motivo.
