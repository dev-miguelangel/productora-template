<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Contexto y Reglas de Ingeniería del Proyecto

Template de sitio web para productoras audiovisuales: landing pública con
portafolio (videos de YouTube y galerías de fotos), formulario de contacto y
panel `/admin`. Cada productora lo despliega en **su propia cuenta de Vercel y
su propio Firebase** (plan gratuito Spark). El README está dirigido a usuarios
no técnicos; la documentación técnica está en `DESARROLLO.md`.

## 1. Stack Tecnológico y Arquitectura
- **Frontend:** Next.js 16 (App Router, `cacheComponents` y `partialPrefetching` activos) · React 19 · TypeScript strict · Tailwind CSS 4 (vía `@tailwindcss/turbopack`) · íconos `lucide-react`.
- **Backend:** sin servidor propio de datos. Firebase 13 (Authentication email/contraseña + Cloud Firestore) usado desde el cliente y protegido por `firestore.rules`. En Next solo hay piezas mínimas: server actions (`app/actions.ts`), `app/api/thumb/[id]` y `app/api/setup/vercel`, y lectura de contenido público en `lib/server/content.ts`.
- **Arquitectura:** capa de datos con puerto/adaptadores. La UI solo habla con la interfaz `DataProvider` (`lib/data/types.ts`), que tiene dos implementaciones:
  - `DemoProvider` (modo **prototipo**, sin variables `NEXT_PUBLIC_FIREBASE_*`): seed en `lib/demo/seed.ts` + `localStorage`.
  - `FirebaseProvider` (modo **producción**): Firestore.
  Toda funcionalidad nueva debe funcionar en **ambos modos**.
- **Estructura:** `app/` rutas · `components/{public,admin,setup,ui}` · `lib/data` (interfaz, providers, validación) · `lib/instagram` · `lib/setup` · `lib/server` · `types/` (tipos de dominio) · `firestore.rules` · `tests/rules`.
- **Testing:** Vitest. Unitarios junto al código en `lib/**/*.test.ts`; reglas de Firestore en `tests/rules/` contra el emulador (requiere Java).

## 2. Comandos de Verificación (Obligatorios)
Antes de dar por finalizada cualquier tarea, debes ejecutar y asegurar que pasen:
- Lint: `npm run lint`
- Chequeo de tipos: `npm run typecheck`
- Tests unitarios: `npm test`
- Si tocaste `firestore.rules`, `FirebaseProvider` o el modelo de datos: `npm run test:rules`

## 3. Reglas Estrictas de Desarrollo (Guardrails)
1. **Planificación antes de ejecución:** Para cualquier cambio que afecte a más de 2 archivos o modifique lógica de negocio, **NO escribas código inmediatamente**. Primero presenta un plan detallando archivos a crear/modificar, cambios en contratos de datos (`types/`, `DataProvider`, documentos de Firestore) y casos borde. Espera aprobación explícita.
2. **Spec-Driven Development:** Toda nueva funcionalidad debe basarse en un archivo de especificación en `docs/specs/FEAT-XXX.md` (la carpeta se crea con la primera spec). Si no existe, solicita o genera primero la especificación. `iadocs/` contiene notas internas de planificación y está en `.gitignore`: no la uses para specs.
3. **Tipado estricto:** Prohibido el uso de `any`; usa `unknown` y estrecha el tipo. Los tipos de dominio viven en `types/index.ts`.
4. **Validación de entradas:** El proyecto no usa Zod. Toda escritura pasa por las funciones `normalize*` de `lib/data/validation.ts` (`normalizeProject`, `normalizeSettings`, `normalizeMessage`), compartidas por ambos providers; agrega ahí la validación de cualquier dato nuevo. Valida también los bodies de las rutas de `app/api/` y los parámetros de URL antes de usarlos. Sus límites (`LIMITS`) deben coincidir con `firestore.rules`: si cambias uno, cambia el otro.
5. **Reglas de Firestore:** `firestore.rules` es la fuente única. No edites a mano `lib/setup/firestore-rules.ts`: se genera con `npm run sync:rules` (corre solo en `predev`/`prebuild`). Cada cambio de reglas lleva pruebas en `tests/rules/` y debe anotarse en las notas de versión (las copias del template deben republicarlas).
6. **Manejo de errores:** No silencies excepciones (`catch` vacíos). Los errores de validación se lanzan con `ValidationError` (`lib/data/types.ts`) y se muestran al usuario con `friendlyError` (`lib/errors.ts`), sin detalles técnicos.
7. **Tests obligatorios:** Toda nueva lógica de negocio o endpoint requiere pruebas unitarias cubriendo el camino feliz y al menos dos casos de error.
8. **Plan gratuito y seguridad:** No agregues dependencias de servicios de pago (p. ej. Firebase Storage exige Blaze; los archivos se enlazan, no se suben). La configuración de Firebase del cliente no es secreta, pero nunca persistas tokens (como el de Vercel en `/setup`).

## 4. Convenciones de Código
- Nombres de archivos en `kebab-case` (ej. `firebase-provider.ts`, `portfolio-grid.tsx`).
- Imports absolutos con el alias `@/`.
- Textos de la interfaz, comentarios y documentación en español; el README se escribe para personas sin conocimientos técnicos.
- Commits siguiendo *Conventional Commits* (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), con el asunto en español.
