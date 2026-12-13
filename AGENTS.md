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
- **Estructura:** `app/` rutas · `components/{public,admin,setup,ui}` · `lib/data` (interfaz, providers, validación) · `lib/instagram` · `lib/setup` · `lib/server` · `types/` (tipos de dominio) · `firestore.rules` · `tests/rules` · `docs/specs/` (specs) · `scripts/` (verificador y hooks) · `.agents/skills/` (skills del flujo).
- **Testing:** Vitest. Unitarios junto al código en `lib/**/*.test.ts` y `scripts/**/*.test.ts`; reglas de Firestore en `tests/rules/` contra el emulador (requiere Java).

## 2. Comandos de Verificación (Obligatorios)
Una tarea solo está terminada cuando pasa **`npm run verify`**, que corre en orden:
- Lint: `npm run lint` (incluye los guardrails: `any`, `catch` vacíos y `console.log` son errores)
- Chequeo de tipos: `npm run typecheck`
- Tests unitarios: `npm test` (`lib/` y `scripts/`)
- Trazabilidad SDD: `npm run check:specs` (specs, citas de los tests, kebab-case y skills)

Además, si tocaste `firestore.rules`, `FirebaseProvider` o el modelo de datos: `npm run test:rules` (emulador, requiere Java).

`verify` corre también en el hook `pre-commit` (`.githooks/`), en CI (`.github/workflows/verify.yml`) y, en Claude Code, al terminar cada turno con cambios (`.claude/settings.json`). No desactives reglas, tests ni hooks para que pase: corrige la causa.

Única excepción, solo en el hook de Claude Code: durante la fase roja (skill `spec-tests`) se puede terminar el turno con tests fallando si **todos** los que fallan citan `[FEAT-NNN/AC-n]` de specs en `approved`. Lint, tipos, `check:specs` y cualquier otro test deben pasar igual, y el pre-commit no tiene excepción: no se hace commit en rojo.

## 3. Reglas Estrictas de Desarrollo (Guardrails)
1. **Planificación antes de ejecución:** Para cualquier cambio que afecte a más de 2 archivos o modifique lógica de negocio, **NO escribas código inmediatamente**. Primero presenta un plan detallando archivos a crear/modificar, cambios en contratos de datos (`types/`, `DataProvider`, documentos de Firestore) y casos borde. Espera aprobación explícita.
2. **Spec-Driven Development:** Toda nueva funcionalidad o cambio de comportamiento sigue el flujo de la sección 4, a partir de una spec en `docs/specs/FEAT-NNN-descripcion.md`. Sin una spec en `approved` no se escribe código. `iadocs/` contiene notas internas de planificación y está en `.gitignore`: no la uses para specs. Las correcciones de bugs pequeños y los cambios de documentación no necesitan spec, pero sí un test que reproduzca el bug.
3. **Tipado estricto:** Prohibido el uso de `any`; usa `unknown` y estrecha el tipo. Los tipos de dominio viven en `types/index.ts`.
4. **Validación de entradas:** El proyecto no usa Zod. Toda escritura pasa por las funciones `normalize*` de `lib/data/validation.ts` (`normalizeProject`, `normalizeSettings`, `normalizeMessage`), compartidas por ambos providers; agrega ahí la validación de cualquier dato nuevo. Valida también los bodies de las rutas de `app/api/` y los parámetros de URL antes de usarlos. Sus límites (`LIMITS`) deben coincidir con `firestore.rules`: si cambias uno, cambia el otro.
5. **Reglas de Firestore:** `firestore.rules` es la fuente única. No edites a mano `lib/setup/firestore-rules.ts`: se genera con `npm run sync:rules` (corre solo en `predev`/`prebuild`). Cada cambio de reglas lleva pruebas en `tests/rules/` y debe anotarse en las notas de versión (las copias del template deben republicarlas).
6. **Manejo de errores:** No silencies excepciones (`catch` vacíos). Los errores de validación se lanzan con `ValidationError` (`lib/data/types.ts`) y se muestran al usuario con `friendlyError` (`lib/errors.ts`), sin detalles técnicos.
7. **Tests obligatorios:** Toda nueva lógica de negocio o endpoint requiere pruebas unitarias cubriendo el camino feliz y al menos dos casos de error.
8. **Plan gratuito y seguridad:** No agregues dependencias de servicios de pago (p. ej. Firebase Storage exige Blaze; los archivos se enlazan, no se suben). La configuración de Firebase del cliente no es secreta, pero nunca persistas tokens (como el de Vercel en `/setup`).

## 4. Flujo SDD + TDD

El detalle está en `docs/specs/README.md`. Cada fase tiene una skill en `.agents/skills/` (Claude Code la ve en `.claude/skills/`, que es un enlace a esa carpeta). Sigue la skill de la fase en la que estás.

| Fase | Skill | Criterio de salida (verificable) |
|---|---|---|
| 0. Explorar idea (opcional) | `idea-explore` | La persona decide seguir, pausar o descartar; brief en `iadocs/ideas/IDEA-NNN-….md` (privado, no se versiona) |
| 1. Refinar y especificar | `spec-new` | Spec en `draft` con criterios `- **AC-n**: Dado…, cuando…, entonces…`, flujo de lógica y archivos a impactar; `check:specs` en verde |
| 2. Aprobar | — (una persona) | La persona cambia `status: approved`. **Nunca la apruebes tú** |
| 3. Tests en rojo | `spec-tests` | Rama `feat/FEAT-NNN-…`, contratos declarados y un test por criterio, con `[FEAT-NNN/AC-n]` en el nombre, que falla por la razón esperada |
| 4. Verde y refactor | `spec-implement` (+ `firestore-change` si toca datos, + `api-route` si toca `app/api/`) | Tests en verde sin modificarlos para que pasen; interfaz con estados de carga, error y vacío |
| 5. Revisar | subagente `spec-reviewer` (`.claude/agents/`) | Sin hallazgos pendientes |
| 6. Cerrar y entregar | `spec-implement` | `status: implemented`, `npm run verify` en verde (falla si un criterio no manual quedó sin test) y resumen con desviaciones e instrucciones de prueba manual |

Reglas del flujo:
- La spec es el contrato. Si durante la implementación algo de la spec resulta incorrecto, detente, propón el cambio a la spec y espera aprobación.
- Los criterios `(manual)` son la excepción: solo para lo que no se puede probar con un test, y se informan comprobados al cerrar.
- No cites en un test un criterio que ese test no prueba de verdad.

## 5. Convenciones de Código
- Nombres de archivos en `kebab-case` (ej. `firebase-provider.ts`, `portfolio-grid.tsx`); `check:specs` lo comprueba en `app/`, `components/`, `lib/`, `types/`, `scripts/` y `tests/`.
- Imports absolutos con el alias `@/`.
- Textos de la interfaz, comentarios y documentación en español; el README se escribe para personas sin conocimientos técnicos.
- Commits siguiendo *Conventional Commits* (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), con el asunto en español.
