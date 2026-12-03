# Template para productoras audiovisuales

Sitio web con portafolio de videos y panel de administración, pensado para que
cada productora lo despliegue en **su propia cuenta de Vercel y su propio
Firebase**, sin costo (plan Hobby de Vercel + plan Spark de Firebase).

- **Landing pública:** portada en formato cine con showreel, portafolio filtrable
  por tipo (video o fotografía) y categoría, reproductor de YouTube
  (`youtube-nocookie.com`), visor de galerías, sección Nosotros y formulario de
  contacto.
- **Panel `/admin`:** trabajos de video (portada automática desde YouTube) o
  de fotografía (galería de hasta 30 fotos), que se pueden ocultar sin
  borrarlos,
  configuración del sitio (nombre, tema claro u oscuro, color de acento, redes),
  estadísticas, bandeja de mensajes y kit para publicar en Instagram (imagen en
  Canvas + texto con hashtags).
- **Seis diseños para la landing**, elegibles en Configuración: Cine (por
  defecto), Bento grid, Pantalla dividida, Masonry, Hero full bleed y Editorial
  asimétrico. Cada uno se puede ver antes de guardarlo con `/?diseno=<nombre>`
  (`cinema`, `bento`, `split`, `masonry`, `fullbleed`, `editorial`).
- **Asistente `/setup`:** pasa el sitio de prototipo a producción paso a paso.

Stack: Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 ·
Firebase 13 (Authentication + Cloud Firestore) · TypeScript.

## Cómo funciona: prototipo y producción

| | Prototipo | Producción |
|---|---|---|
| Cuándo | No existen las variables `NEXT_PUBLIC_FIREBASE_*` | Las variables existen |
| Datos | Contenido de ejemplo + cambios guardados en el navegador | Cloud Firestore |
| Panel | Abierto, con aviso y botón **Habilitar proyecto** | Login con email y contraseña |

Toda la app pasa por una sola interfaz de datos (`lib/data/types.ts`) con dos
implementaciones: `DemoProvider` (localStorage) y `FirebaseProvider` (Firestore).

## Para una productora nueva

1. Despliega este repositorio en Vercel sin variables de entorno. El sitio
   arranca en modo prototipo.
2. Entra a `/admin`, personaliza nombre, colores, textos y redes, y prueba el
   portafolio.
3. Pulsa **Habilitar proyecto** y sigue el asistente:
   1. Revisar la identidad.
   2. Crear el proyecto de Firebase (Authentication con email/contraseña y
      Firestore) y pegar su `firebaseConfig`.
   3. Publicar las reglas de seguridad (`firestore.rules`) y verificarlas.
   4. Crear la cuenta de administrador.
   5. Subir la configuración y, si quieres, los proyectos del prototipo.
   6. Cargar las variables en Vercel y volver a desplegar: a mano copiando un
      bloque, o automático con un token de Vercel de un solo uso.
4. Cuando termine el despliegue, entra a `/admin/login`.

> **Importante:** crea el administrador (paso 4) **antes** de publicar las
> variables en Vercel. Mientras no exista `settings/admins`, cualquier persona
> con sesión en tu Firebase podría registrarse como primer administrador. Si
> configuras las variables a mano sin usar el asistente, crea el administrador
> de inmediato.

## Dónde viven los videos y las fotos

El sitio no guarda archivos: así se mantiene en el plan gratuito de Firebase
(Firebase Storage exige el plan de pago Blaze).

- **Videos:** se suben a YouTube y se pega el enlace.
- **Fotos:** se pegan enlaces directos a cada imagen, alojadas en tu propio
  sitio o en servicios como Cloudinary o ImgBB. Los enlaces para compartir de
  Google Drive o Google Fotos no sirven porque no abren solo la imagen. Para que
  el kit de Instagram pueda usar una foto como fondo, su servidor debe permitir
  CORS (Cloudinary e ImgBB lo hacen); si no, la pieza se genera sin imagen.

## Desarrollo local

```bash
npm install
npm run dev          # http://localhost:3000, en modo prototipo
```

### Probar el modo producción sin un Firebase real

Los proyectos con ID `demo-*` en localhost se conectan a los emuladores locales
(requiere Java):

```bash
npm run emulators    # Firestore :8080 y Auth :9099, con firestore.rules cargadas
```

En otra terminal, crea `.env.local` con:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=demo-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-productora.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-productora
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:demo
```

y reinicia `npm run dev`. También puedes recorrer el asistente `/setup` sin
`.env.local`, pegando esa misma configuración en el paso 2.

### Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Next.js (sincronizan antes las reglas del asistente) |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:rules` | Pruebas de `firestore.rules` contra el emulador |
| `npm run emulators` | Emuladores de Firestore y Auth |
| `npm run typecheck` / `lint` | TypeScript y ESLint |
| `npm run sync:rules` | Copia `firestore.rules` al asistente (`lib/setup/firestore-rules.ts`) |

## Modelo de datos

| Ruta | Contenido | Acceso |
|---|---|---|
| `projects/{id}` | Tipo (video o foto), título, cliente, categoría, video o fotos, portada, año, destacado, visible, orden | El público lee solo los visibles; admin lee todo y escribe |
| `projectStats/{projectId}` | Contador de reproducciones | El público solo suma +1; lectura admin |
| `settings/site` | Identidad, tema, diseño de la landing, textos, contacto, redes, categorías | Lectura pública, escritura admin |
| `settings/admins` | UIDs de administradores | Solo admins (el primero se registra una vez) |
| `messages/{id}` | Mensajes del formulario de contacto | El público solo crea; admin lee, marca y borra |

Las reglas validan tipo, tamaño y campos permitidos de cada documento. Hay 35
pruebas en `tests/rules/` que usan el mismo `FirebaseProvider` que la app.

## Seguridad: checklist antes de compartir el sitio

- [ ] Crear el administrador antes de publicar las variables (ver arriba).
- [ ] Desactivar el registro público en Firebase: Authentication → Settings →
      User actions → desmarcar *Enable create (sign-up)*.
- [ ] Activar **App Check** (reCAPTCHA v3, gratis) y aplicarlo en Firestore. El
      formulario de contacto y el contador de vistas aceptan escrituras
      anónimas; sin App Check, un bot podría agotar la cuota diaria gratuita de
      escrituras y bloquear también los cambios del panel ese día.
- [ ] Restringir la API key de Firebase por dominio en Google Cloud Console →
      Credenciales (referentes HTTP: tu dominio y `*.vercel.app`).
- [ ] Agregar tu dominio en Firebase → Authentication → Settings → Authorized
      domains.
- [ ] Si usaste el paso automático de Vercel, borrar el token.

Limitaciones conocidas: el contador de reproducciones es orientativo (sin login
de visitantes no se puede impedir que alguien lo repita; la app cuenta una vez
por sesión del navegador). Las reglas no pueden validar elemento por elemento
las listas `categories` y `uids`; solo un administrador puede escribirlas.

## Estructura

```
app/                 rutas: landing, /admin, /setup, /api/thumb, /api/setup/vercel
components/public/   landing (hero, portafolio, reproductor, contacto)
components/admin/    panel (proyectos, configuración, mensajes, kit de Instagram)
components/setup/    asistente para habilitar el proyecto
lib/data/            interfaz de datos, providers y validación compartida
lib/instagram/       pieza gráfica en Canvas y texto para publicar
lib/setup/           lectura de firebaseConfig y comprobaciones del asistente
firestore.rules      reglas de seguridad (fuente única)
tests/rules/         pruebas de las reglas
```
