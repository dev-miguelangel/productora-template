/**
 * Proxy de miniaturas de YouTube en el mismo origen.
 *
 * img.youtube.com no envía cabeceras CORS: si el canvas del kit de Instagram
 * dibuja esa imagen directamente queda "contaminado" y no se puede exportar.
 * Solo acepta IDs de video válidos y dos calidades, así que no es un proxy abierto.
 */
const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const QUALITIES = new Set(["maxresdefault", "hqdefault"]);

export async function GET(request: Request, ctx: RouteContext<"/api/thumb/[id]">) {
  const { id } = await ctx.params;
  const quality = new URL(request.url).searchParams.get("q") ?? "maxresdefault";
  if (!ID_PATTERN.test(id) || !QUALITIES.has(quality)) {
    return new Response("Solicitud inválida", { status: 400 });
  }

  const upstream = await fetch(`https://img.youtube.com/vi/${id}/${quality}.jpg`);
  if (!upstream.ok) {
    return new Response("Miniatura no encontrada", { status: 404 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
    },
  });
}
