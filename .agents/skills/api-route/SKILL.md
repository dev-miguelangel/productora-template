---
name: api-route
description: Procedimiento para crear o modificar un route handler en app/api de este proyecto, con contrato explícito, validación de la entrada en una función pura testeada, respuestas HTTP coherentes y errores sin detalles técnicos. Usar cuando una spec define "Contratos de API" o se pide un endpoint, webhook o proxy en el servidor.
---

# Crear o cambiar una ruta en `app/api/`

## Primero: ¿hace falta una ruta?

Este proyecto **no tiene una API propia de datos**: el contenido se lee y se
escribe desde el navegador con `DataProvider` y lo protegen las reglas de
Firestore (skill `firestore-change`). Una ruta en `app/api/` se justifica solo
para lo que el navegador no puede hacer por su cuenta. Las dos que existen son
ejemplos de ese caso:

- `app/api/thumb/[id]/route.ts`: proxy de un recurso externo sin CORS.
- `app/api/setup/vercel/route.ts`: llamada a una API externa con un token.

Para invalidar la caché de la landing tras un cambio ya existe una server
action: `refreshPublicContent` en `app/actions.ts`.

Si el pedido es leer o guardar datos del sitio, no crees una ruta: usa el
provider. Si dudas, pregunta.

## Antes de escribir

1. Lee la guía de la versión instalada:
   `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`.
   Con `cacheComponents` activo, un `GET` que no lee datos de la petición se
   prerenderiza en el build: si debe responder en cada petición, tiene que leer
   `request` o sus parámetros.
2. El contrato debe estar en la sección "Contratos de API" de la spec: método,
   ruta, forma de la entrada y cada respuesta con su código.

## Estructura

1. **Validación en una función pura, en `lib/`**: por ejemplo,
   `lib/<area>/<nombre>-request.ts` exporta
   `parse<Nombre>Request(input: unknown)`, que devuelve un resultado tipado o
   lanza `ValidationError` con un mensaje en español apto para el usuario.
   - Recibe `unknown`, comprueba cada campo con `typeof` y patrones
     estrictos (listas permitidas antes que listas prohibidas), y rechaza
     claves o valores inesperados.
   - Reutiliza `LIMITS` y las validaciones de `lib/data/validation.ts` cuando
     el dato es del mismo tipo.
2. **Tests de esa función** en `lib/<area>/<nombre>-request.test.ts`, citando
   la spec: `[FEAT-NNN/AC-n]`. Camino feliz y al menos dos rechazos. Así corren
   en `npm test` sin servidor.
3. **Handler delgado** en `app/api/<ruta>/route.ts`:
   - Un comentario al inicio con qué hace, por qué existe y qué **no** permite
     (como en las rutas actuales).
   - Lee el cuerpo con `await request.json()` dentro de `try`: si falla,
     responde `400`. Nunca un `catch` vacío.
   - Llama a la función de validación; un `ValidationError` se convierte en
     `400` con su mensaje.
   - Tipa el contexto de rutas dinámicas con `RouteContext<"/api/...">`.
4. **Respuestas coherentes** (usa siempre las mismas para el mismo caso):

   | Código | Cuándo |
   |---|---|
   | `200` | Éxito: `Response.json({ ok: true, … })` |
   | `400` | Entrada inválida: `{ ok: false, error }` con un mensaje para el usuario |
   | `403` | La operación no está permitida para quien la pide |
   | `404` | El recurso no existe, o la ruta no aplica en el modo actual (por ejemplo, `/api/setup/vercel` en producción) |
   | `502` | Falló un servicio externo; el mensaje lo dice sin exponer su respuesta cruda |

   Nunca devuelvas stack traces, tokens ni respuestas internas de terceros.

## Seguridad y límites

- **No es un proxy abierto**: si reenvía peticiones, el destino es fijo y los
  parámetros se validan contra una lista permitida.
- **Secretos**: los tokens que llegan en la petición se usan y se descartan;
  no se guardan ni se registran. No crees variables de entorno secretas sin
  documentarlas en `.env.example` y en `DESARROLLO.md`.
- **Autenticación**: una ruta no sabe quién es el administrador (la sesión de
  Firebase vive en el navegador). No hagas en una ruta escrituras que dependan
  de ser admin: deben pasar por Firestore y sus reglas.
- **Vercel**: el cuerpo de la petición y de la respuesta tiene un máximo de
  4,5 MB, y la ejecución corre en el runtime Node.js (no uses
  `runtime = "edge"`).
- **Caché**: declara `Cache-Control` solo para respuestas públicas e
  inmutables, como hace `/api/thumb`.

## Criterio de salida

- El contrato de la spec coincide con lo implementado: cada código de
  respuesta tiene un caso que lo produce.
- La validación vive en `lib/`, con tests `[FEAT-NNN/AC-n]` en verde.
- `npm run verify` en verde.
- `DESARROLLO.md` menciona la ruta nueva en "Estructura" si cambia lo que hay
  en `app/api/`.
