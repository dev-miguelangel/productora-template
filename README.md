# Sitio web para productoras audiovisuales

Una página web lista para usar, con tu portafolio de videos y fotos, formulario
de contacto y un panel para administrarlo todo sin saber programar.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdev-miguelangel%2Fproductora-template&project-name=mi-productora&repository-name=mi-productora)

## Qué incluye

- **Portafolio** de videos (de YouTube) y de fotografía, con filtros por tipo y
  categoría, y un reproductor y visor de fotos a pantalla completa.
- **Seis diseños** para la página principal. Puedes cambiarlo cuando quieras.
- **Formulario de contacto**: los mensajes llegan a tu panel.
- **Panel de administración** para agregar trabajos, ocultarlos, cambiar
  textos, colores y redes sociales, y ver cuántas veces se vio cada trabajo.
- **Kit para Instagram**: arma la imagen y el texto de cada publicación.
- Tema claro u oscuro y el color de tu marca.

## Qué necesitas

- Una cuenta de **GitHub**, una de **Vercel** y una de **Google** (para
  Firebase). Las tres se crean gratis.
- No necesitas instalar nada en tu computador: todo se hace desde el navegador.
- Tus videos subidos a **YouTube** (públicos u ocultos con enlace).
- Para las fotos, un lugar donde alojarlas con un enlace directo a cada imagen,
  como [Cloudinary](https://cloudinary.com) o [ImgBB](https://imgbb.com).

### Cuánto cuesta

- **Firebase** (la base de datos): gratis para el uso normal de un sitio como
  este.
- **Vercel** (donde vive la página): su plan gratuito (Hobby) es solo para uso
  personal y no comercial. Para el sitio de una empresa corresponde el plan
  **Pro**. Revisa los precios y condiciones actuales en
  [vercel.com/pricing](https://vercel.com/pricing).
- **Dominio propio** (opcional, como `tuproductora.com`): se compra aparte.

## Paso 1: crea tu copia del sitio

1. Pulsa el botón **Deploy** de arriba.
2. Vercel te pedirá entrar. Elige **Continuar con GitHub**.
3. Escribe el nombre que quieras para tu proyecto y pulsa **Create** (o
   **Deploy**). Vercel crea una copia del sitio en tu GitHub y lo publica.
4. Espera uno o dos minutos. Al terminar verás la dirección de tu sitio
   (algo como `mi-productora.vercel.app`).

Tu sitio ya funciona, en **modo prototipo**: muestra contenido de ejemplo y el
panel está abierto, pero lo que cambies solo se guarda en tu navegador.

## Paso 2: personalízalo

1. Entra a `tu-sitio.vercel.app/admin`.
2. En **Configuración**, cambia el nombre, la frase, los colores, el diseño de
   la portada, tus datos de contacto y tus redes sociales.
3. En **Proyectos**, prueba agregar un trabajo: pega el enlace de un video de
   YouTube o los enlaces de tus fotos.

Así ves cómo quedará antes de dar el paso siguiente.

## Paso 3: habilita tu sitio

Este paso conecta el sitio a tu propia base de datos para que lo que hagas en
el panel quede publicado para todos y el panel pida contraseña. Toma entre 15 y
20 minutos.

1. En el panel, pulsa **Habilitar proyecto** (arriba, en el aviso de modo
   prototipo).
2. Sigue el asistente. Te guía para:
   - crear tu proyecto gratuito en Firebase y conectarlo;
   - activar las reglas de seguridad;
   - crear tu cuenta de administrador;
   - pasar a tu base de datos lo que personalizaste;
   - copiar la configuración en Vercel y volver a publicar el sitio.
3. Cuando Vercel termine de publicar, entra a `tu-sitio.vercel.app/admin/login`
   con el email y la contraseña que creaste.

> Crea tu cuenta de administrador en el asistente **antes** de copiar la
> configuración en Vercel. Así nadie más puede reclamar el panel.

## Paso 4 (opcional): usa tu propio dominio

1. En Vercel, abre tu proyecto → **Settings** → **Domains** y escribe tu
   dominio. Vercel te dirá qué registros configurar donde compraste el dominio.
2. En Firebase, abre **Authentication** → **Settings** → **Authorized domains**
   y agrega el mismo dominio.

## Uso diario

- **Agregar un trabajo:** Panel → Proyectos → Agregar proyecto.
- **Ocultar un trabajo** sin borrarlo: el botón del ojo en la lista.
- **Leer mensajes:** Panel → Mensajes.
- **Publicar en Instagram:** el botón del avión de papel en cada trabajo.
- **Cambiar el diseño o los colores:** Panel → Configuración.

## Mantén tu sitio seguro

Después de habilitarlo, dedica cinco minutos a esto:

- En Firebase → **Authentication** → **Settings** → **User actions**, desactiva
  la creación de cuentas nuevas (*Enable create / sign-up*). El asistente te lo
  recuerda.
- Activa **App Check** en Firebase para frenar bots en el formulario de
  contacto.
- Si usaste un token de Vercel en el asistente, bórralo en
  [vercel.com/account/tokens](https://vercel.com/account/tokens).

La lista completa y su explicación están en la [guía técnica](DESARROLLO.md#seguridad-checklist-antes-de-compartir-el-sitio).

## Preguntas frecuentes

**¿Puedo cambiar el diseño después?** Sí, cuando quieras, desde Configuración.
Cada diseño tiene una vista previa antes de guardarlo.

**Mis fotos no aparecen.** El enlace debe abrir solo la imagen. Los enlaces para
compartir de Google Drive o Google Fotos no sirven; usa Cloudinary o ImgBB.

**Después de habilitar sigo viendo el aviso de modo prototipo.** Vercel aún no
termina de publicar o faltan las variables. Revisa el paso 6 del asistente y,
en Vercel, que el último despliegue diga *Ready*.

**Olvidé mi contraseña.** En Firebase → **Authentication** → **Users**, abre el
menú de tu usuario y elige restablecer la contraseña: te llegará un email.

**¿Recibo mejoras de este proyecto?** Tu copia es independiente y no se
actualiza sola. Si aparece una versión nueva, la guía técnica explica cómo
incorporarla.

## Licencia y desarrollo

Código abierto con licencia [MIT](LICENSE): puedes usarlo, modificarlo y
compartirlo libremente.

¿Quieres modificar el código? Revisa la [guía técnica](DESARROLLO.md).
