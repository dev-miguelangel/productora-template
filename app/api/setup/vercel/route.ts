/**
 * Paso automático (opcional) del asistente: carga las variables de Firebase
 * en el proyecto de Vercel y redespliega producción.
 *
 * - Solo existe mientras el sitio está en modo prototipo.
 * - Solo escribe las seis variables NEXT_PUBLIC_FIREBASE_*: no sirve para
 *   modificar otras variables del proyecto.
 * - El token llega en la petición, se usa y se descarta: nunca se guarda ni se registra.
 */
import { appMode } from "@/lib/mode";
import { CONFIG_VALUE_PATTERN, ENV_NAMES } from "@/lib/setup/firebase-config";

const API = "https://api.vercel.com";
const ALLOWED_KEYS = new Set(Object.values(ENV_NAMES));
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,200}$/;
const SLUG_PATTERN = /^[A-Za-z0-9_.-]{1,100}$/;

interface Body {
  token?: unknown;
  project?: unknown;
  teamId?: unknown;
  env?: unknown;
}

function fail(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
}

async function vercel(token: string, path: string, init: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function vercelError(status: number, data: { error?: { message?: string } }): string {
  if (status === 401 || status === 403) {
    return "Vercel rechazó el token o no tiene acceso a ese proyecto. Revisa el token y el equipo.";
  }
  if (status === 404) return "No encontramos ese proyecto en Vercel. Revisa el nombre o ID.";
  return data.error?.message ?? `Vercel respondió con un error (${status}).`;
}

export async function POST(request: Request) {
  if (appMode !== "demo") return fail(404, "El proyecto ya está habilitado.");

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Solicitud inválida.");
  }

  const { token, project, teamId, env } = body;
  if (typeof token !== "string" || !TOKEN_PATTERN.test(token)) {
    return fail(400, "El token de Vercel no tiene el formato esperado.");
  }
  if (typeof project !== "string" || !SLUG_PATTERN.test(project)) {
    return fail(400, "Escribe el nombre o ID del proyecto en Vercel.");
  }
  if (teamId !== undefined && teamId !== "" && (typeof teamId !== "string" || !SLUG_PATTERN.test(teamId))) {
    return fail(400, "El ID del equipo no es válido.");
  }
  if (!env || typeof env !== "object") return fail(400, "Faltan las variables.");
  const entries = Object.entries(env as Record<string, unknown>);
  if (
    entries.length === 0 ||
    entries.some(([k, v]) => !ALLOWED_KEYS.has(k) || typeof v !== "string" || !CONFIG_VALUE_PATTERN.test(v))
  ) {
    return fail(400, "Solo se pueden cargar las variables NEXT_PUBLIC_FIREBASE_*.");
  }

  const team = typeof teamId === "string" && teamId ? `teamId=${encodeURIComponent(teamId)}` : "";
  const projectPath = encodeURIComponent(project);

  // 1. Variables de entorno (crea o actualiza)
  const envResult = await vercel(token, `/v10/projects/${projectPath}/env?upsert=true${team ? `&${team}` : ""}`, {
    method: "POST",
    body: JSON.stringify(
      entries.map(([key, value]) => ({
        key,
        value,
        type: "plain",
        target: ["production", "preview", "development"],
      })),
    ),
  });
  if (!envResult.response.ok) return fail(502, vercelError(envResult.response.status, envResult.data));
  const failed = (envResult.data.failed ?? []) as { error?: { key?: string; message?: string } }[];
  if (failed.length > 0) {
    return fail(502, `No se pudieron guardar algunas variables: ${failed.map((f) => f.error?.key ?? f.error?.message).join(", ")}.`);
  }

  // 2. Último despliegue de producción
  const list = await vercel(
    token,
    `/v7/deployments?projectId=${projectPath}&target=production&state=READY&limit=1${team ? `&${team}` : ""}`,
  );
  if (!list.response.ok) return fail(502, vercelError(list.response.status, list.data));
  const latest = (list.data.deployments ?? [])[0] as { uid: string; name: string } | undefined;
  if (!latest) {
    return Response.json({
      ok: true,
      redeployed: false,
      message: "Variables guardadas. No encontramos un despliegue de producción para repetir: haz un deploy desde Vercel.",
    });
  }

  // 3. Redeploy para que el build incluya las variables nuevas
  const deploy = await vercel(token, `/v13/deployments?forceNew=1${team ? `&${team}` : ""}`, {
    method: "POST",
    body: JSON.stringify({ name: latest.name, deploymentId: latest.uid, target: "production" }),
  });
  if (!deploy.response.ok) {
    return Response.json({
      ok: true,
      redeployed: false,
      message: `Variables guardadas, pero el redeploy falló: ${vercelError(deploy.response.status, deploy.data)} Hazlo desde Vercel.`,
    });
  }

  return Response.json({
    ok: true,
    redeployed: true,
    url: deploy.data.url ? `https://${deploy.data.url}` : null,
    message: "Variables guardadas y redeploy en curso. Tarda uno o dos minutos.",
  });
}
