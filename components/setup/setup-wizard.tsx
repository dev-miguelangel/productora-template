"use client";

import { ArrowLeft, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { DemoProvider } from "@/lib/data/demo-provider";
import {
  envBlock,
  envEntries,
  parseFirebaseConfig,
  toFirebaseOptions,
  type FirebaseKey,
} from "@/lib/setup/firebase-config";
import {
  createAdmin,
  currentSetupUser,
  migrateContent,
  testConnection,
  verifyRules,
  type MigrationResult,
} from "@/lib/setup/firebase-checks";
import { FIRESTORE_RULES } from "@/lib/setup/firestore-rules";
import { CodeBlock, ExtLink, Instructions, Notice, StepHeader } from "./ui";

const STORAGE_KEY = "productora:setup:v1";

const STEPS = [
  "Identidad",
  "Conectar Firebase",
  "Reglas de seguridad",
  "Administrador",
  "Contenido",
  "Publicar en Vercel",
  "Listo",
] as const;

interface SetupState {
  step: number;
  /** Paso más avanzado al que se puede ir. */
  reached: number;
  config: Record<FirebaseKey, string> | null;
  rulesOk: boolean;
  adminEmail: string | null;
  migration: MigrationResult | null;
}

const INITIAL: SetupState = {
  step: 0,
  reached: 0,
  config: null,
  rulesOk: false,
  adminEmail: null,
  migration: null,
};

function loadState(): SetupState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...INITIAL, ...JSON.parse(raw) } : INITIAL;
  } catch {
    return INITIAL;
  }
}

export function SetupWizard() {
  const [state, setState] = useState<SetupState>(loadState);

  useEffect(() => {
    // Nunca se guardan contraseñas ni tokens: solo datos públicos y progreso.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  function update(patch: Partial<SetupState>) {
    setState((s) => ({ ...s, ...patch }));
  }

  function next() {
    setState((s) => ({ ...s, step: s.step + 1, reached: Math.max(s.reached, s.step + 1) }));
    window.scrollTo({ top: 0 });
  }

  const props = { state, update, next };

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            Volver al panel
          </Link>
          <p className="text-sm font-medium">Habilitar proyecto</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-8 md:grid-cols-[14rem_1fr] md:py-12">
        <nav aria-label="Pasos">
          <ol className="flex gap-1 overflow-x-auto md:flex-col">
            {STEPS.map((label, index) => {
              const done = index < state.reached;
              const current = index === state.step;
              const reachable = index <= state.reached;
              return (
                <li key={label} className="shrink-0">
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => update({ step: index })}
                    aria-current={current ? "step" : undefined}
                    className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm ${
                      current ? "bg-ink/5 font-medium text-ink dark:bg-ink/10" : reachable ? "text-muted hover:text-ink" : "text-muted/50"
                    }`}
                  >
                    <span
                      className={`tabular grid size-6 shrink-0 place-items-center rounded-full text-xs ${
                        done && !current ? "bg-accent text-on-accent" : current ? "bg-ink text-canvas" : "border border-line"
                      }`}
                    >
                      {done && !current ? <Check className="size-3.5" aria-hidden /> : index + 1}
                    </span>
                    <span className="hidden md:inline">{label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <main className="min-w-0">
          {state.step === 0 && <IdentityStep {...props} />}
          {state.step === 1 && <FirebaseStep {...props} />}
          {state.step === 2 && <RulesStep {...props} />}
          {state.step === 3 && <AdminStep {...props} />}
          {state.step === 4 && <ContentStep {...props} />}
          {state.step === 5 && <PublishStep {...props} />}
          {state.step === 6 && <DoneStep {...props} />}
        </main>
      </div>
    </div>
  );
}

interface StepProps {
  state: SetupState;
  update: (patch: Partial<SetupState>) => void;
  next: () => void;
}

function IdentityStep({ next }: StepProps) {
  const { settings } = useSiteSettings();
  const socials = Object.values(settings.socials).filter(Boolean).length;
  return (
    <section>
      <StepHeader title="Revisa la identidad">
        Esto es lo que verán tus visitantes. Puedes subirlo tal cual a tu base de datos en el paso
        5 y seguir editándolo después desde el panel.
      </StepHeader>
      <dl className="grid max-w-2xl gap-x-8 gap-y-4 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted">Nombre</dt>
          <dd className="font-wide font-extrabold">{settings.siteName}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Tema y acento</dt>
          <dd className="flex items-center gap-2">
            <span className="size-4 rounded-full border border-line" style={{ background: settings.accentColor }} aria-hidden />
            {settings.theme === "dark" ? "Oscuro" : "Claro"}, {settings.accentColor}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Contacto</dt>
          <dd>{settings.email || "Sin email"}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Redes</dt>
          <dd>{socials === 0 ? "Ninguna" : `${socials} configuradas`}</dd>
        </div>
      </dl>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button onClick={next}>Continuar</Button>
        <ButtonLink href="/admin/settings" variant="secondary">
          Editar configuración
        </ButtonLink>
      </div>
    </section>
  );
}

function FirebaseStep({ state, update, next }: StepProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  async function connect() {
    const parsed = parseFirebaseConfig(text);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setChecking(true);
    setError(null);
    const result = await testConnection(toFirebaseOptions(parsed.config));
    setChecking(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    // Una configuración nueva invalida lo verificado después.
    const changed = state.config?.projectId !== parsed.config.projectId;
    update({
      config: parsed.config,
      ...(changed ? { rulesOk: false, adminEmail: null, migration: null } : {}),
    });
  }

  return (
    <section>
      <StepHeader title="Conecta tu proyecto de Firebase">
        Firebase guarda los proyectos, la configuración y los mensajes. El plan gratuito (Spark)
        alcanza para este sitio.
      </StepHeader>
      <Instructions
        items={[
          <>Entra a la <ExtLink href="https://console.firebase.google.com/">consola de Firebase</ExtLink> y crea un proyecto. Google Analytics es opcional.</>,
          <>En <strong>Authentication</strong>, pulsa Comenzar y activa el proveedor <strong>Correo electrónico/contraseña</strong>.</>,
          <>En <strong>Firestore Database</strong>, crea la base de datos. Si te pide elegir edición, elige <strong>Standard</strong> (la que tiene plan gratuito); luego el modo de producción y la ubicación más cercana a tu público.</>,
          <>En la configuración del proyecto (ícono de engranaje), agrega una <strong>app web</strong>. No hace falta Firebase Hosting.</>,
          <>Copia el bloque <code className="rounded bg-ink/10 px-1">firebaseConfig</code> que aparece y pégalo aquí abajo.</>,
        ]}
      />
      <div className="mt-6 max-w-2xl space-y-4">
        <Field label="Configuración de la app web" hint="Estos datos son públicos: identifican tu proyecto, no dan acceso a él.">
          {(p) => (
            <Textarea
              {...p}
              rows={9}
              spellCheck={false}
              className="font-mono text-xs"
              placeholder={'const firebaseConfig = {\n  apiKey: "…",\n  authDomain: "…",\n  projectId: "…",\n  …\n};'}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        {state.config && !error && (
          <Notice tone="success">
            Conectado al proyecto <strong>{state.config.projectId}</strong>.
          </Notice>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void connect()} disabled={checking || !text.trim()} variant={state.config ? "secondary" : "primary"}>
            {checking && <Loader2 className="animate-spin" aria-hidden />}
            {state.config ? "Conectar otra configuración" : "Probar conexión"}
          </Button>
          {state.config && <Button onClick={next}>Continuar</Button>}
        </div>
      </div>
    </section>
  );
}

function RulesStep({ state, update, next }: StepProps) {
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const projectId = state.config?.projectId ?? "TU-PROYECTO";

  async function verify() {
    if (!state.config) return;
    setChecking(true);
    setError(null);
    const result = await verifyRules(toFirebaseOptions(state.config));
    setChecking(false);
    if (result.ok) update({ rulesOk: true });
    else {
      update({ rulesOk: false });
      setError(result.error);
    }
  }

  return (
    <section>
      <StepHeader title="Publica las reglas de seguridad">
        Las reglas deciden quién puede leer y escribir. Con estas, cualquiera ve el portafolio y
        puede enviar mensajes, pero solo tu cuenta de administrador puede modificar el contenido.
      </StepHeader>
      <Instructions
        items={[
          <>Abre <ExtLink href={`https://console.firebase.google.com/project/${projectId}/firestore/rules`}>Firestore → Reglas</ExtLink>.</>,
          <>Borra todo el contenido del editor, pega estas reglas y pulsa <strong>Publicar</strong>.</>,
          <>Vuelve aquí y pulsa Verificar.</>,
        ]}
      />
      <div className="mt-6 space-y-4">
        <CodeBlock code={FIRESTORE_RULES} label="firestore.rules" />
        <p className="max-w-2xl text-xs text-muted">
          Si usas la terminal: <code className="rounded bg-ink/10 px-1">npx firebase-tools deploy --only firestore:rules --project {projectId}</code>
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        {state.rulesOk && !error && (
          <Notice tone="success">Reglas activas: lectura pública del sitio y escritura bloqueada para visitantes.</Notice>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void verify()} disabled={checking} variant={state.rulesOk ? "secondary" : "primary"}>
            {checking && <Loader2 className="animate-spin" aria-hidden />}
            Verificar reglas
          </Button>
          {state.rulesOk && <Button onClick={next}>Continuar</Button>}
        </div>
      </div>
    </section>
  );
}

function AdminStep({ state, update, next }: StepProps) {
  const [email, setEmail] = useState(state.adminEmail ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const projectId = state.config?.projectId ?? "";

  const mismatch = confirm.length > 0 && confirm !== password;
  const tooShort = password.length > 0 && password.length < 8;

  async function submit() {
    if (!state.config) return;
    setPending(true);
    setError(null);
    const result = await createAdmin(toFirebaseOptions(state.config), email.trim(), password);
    setPending(false);
    if (result.ok) {
      update({ adminEmail: email.trim() });
      setNotice(result.message ?? null);
      setPassword("");
      setConfirm("");
    } else setError(result.error);
  }

  return (
    <section>
      <StepHeader title="Crea la cuenta de administrador">
        Con esta cuenta entrarás al panel cuando el sitio esté habilitado. Solo se puede registrar
        un primer administrador por proyecto.
      </StepHeader>

      {state.adminEmail ? (
        <div className="max-w-2xl space-y-4">
          <Notice tone="success">
            <strong>{state.adminEmail}</strong> es el administrador del sitio.
            {notice && <> {notice}</>}
          </Notice>
          <Notice tone="warning">
            Ahora desactiva el registro público para que nadie más cree cuentas: en{" "}
            <ExtLink href={`https://console.firebase.google.com/project/${projectId}/authentication/settings`}>
              Authentication → Settings → User actions
            </ExtLink>{" "}
            desmarca la opción de crear cuentas (<strong>Enable create (sign-up)</strong>) y guarda. Aunque alguien creara una cuenta, las
            reglas no le darían acceso; esto solo evita cuentas basura.
          </Notice>
          <Button onClick={next}>Continuar</Button>
        </div>
      ) : (
        <form
          className="grid max-w-md gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Field label="Email">
            {(p) => <Input {...p} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Field label="Contraseña" hint="Mínimo 8 caracteres." error={tooShort ? "Usa al menos 8 caracteres." : undefined}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
          </Field>
          <Field label="Repite la contraseña" error={mismatch ? "Las contraseñas no coinciden." : undefined}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <div>
            <Button type="submit" disabled={pending || !email || password.length < 8 || confirm !== password}>
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              Crear administrador
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

function ContentStep({ state, update, next }: StepProps) {
  const [demo] = useState(() => new DemoProvider().exportState());
  const [includeSettings, setIncludeSettings] = useState(true);
  const [includeProjects, setIncludeProjects] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (!state.config) return;
    let active = true;
    void currentSetupUser(toFirebaseOptions(state.config)).then((email) => {
      if (active) setSessionEmail(email);
    });
    return () => {
      active = false;
    };
  }, [state.config]);

  async function migrate() {
    if (!state.config) return;
    setPending(true);
    setError(null);
    try {
      const result = await migrateContent(toFirebaseOptions(state.config), demo, {
        settings: includeSettings,
        projects: includeProjects,
      });
      update({ migration: result });
    } catch (err) {
      const code = (err as { code?: string }).code;
      setError(
        code === "unauthenticated" || code === "permission-denied"
          ? "La sesión de administrador expiró. Vuelve al paso 4 y entra con tu cuenta."
          : "No se pudo subir el contenido. Inténtalo de nuevo.",
      );
    } finally {
      setPending(false);
    }
  }

  const m = state.migration;
  return (
    <section>
      <StepHeader title="Sube el contenido del prototipo">
        Elige qué copiar a tu base de datos. Los mensajes del prototipo son de ejemplo y no se suben.
      </StepHeader>

      {sessionEmail === null && !m && (
        <div className="mb-4">
          <Notice tone="warning">No hay sesión de administrador en este navegador. Vuelve al paso 4 y entra con tu cuenta.</Notice>
        </div>
      )}

      {m ? (
        <div className="max-w-2xl space-y-4">
          <Notice tone="success">
            {[
              m.settings && "Se subió la configuración del sitio.",
              m.projects > 0 && `Se subieron ${m.projects} proyectos.`,
              m.skippedProjects > 0 && "Los proyectos no se subieron porque tu base ya tenía proyectos.",
              !m.settings && m.projects === 0 && m.skippedProjects === 0 && "No se subió contenido: el sitio empezará vacío.",
            ].filter(Boolean).join(" ")}
          </Notice>
          <Button onClick={next}>Continuar</Button>
        </div>
      ) : (
        <div className="max-w-2xl space-y-4">
          <label className="flex gap-3 rounded-md border border-line bg-surface p-4">
            <input type="checkbox" className="mt-1 size-4 accent-[var(--accent)]" checked={includeSettings} onChange={(e) => setIncludeSettings(e.target.checked)} />
            <span>
              <span className="font-medium">Configuración del sitio</span>
              <span className="block text-sm text-muted">Nombre, frase, tema, acento, textos, contacto, redes y categorías.</span>
            </span>
          </label>
          <label className="flex gap-3 rounded-md border border-line bg-surface p-4">
            <input type="checkbox" className="mt-1 size-4 accent-[var(--accent)]" checked={includeProjects} onChange={(e) => setIncludeProjects(e.target.checked)} />
            <span>
              <span className="font-medium">Proyectos del prototipo ({demo.projects.length})</span>
              <span className="block text-sm text-muted">
                Déjalo sin marcar si son los videos de ejemplo: así empiezas con el portafolio vacío y agregas los tuyos.
              </span>
            </span>
          </label>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void migrate()} disabled={pending || sessionEmail === null}>
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              {includeSettings || includeProjects ? "Subir contenido" : "Continuar sin subir nada"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function PublishStep({ state, next }: StepProps) {
  const [token, setToken] = useState("");
  const [project, setProject] = useState("");
  const [teamId, setTeamId] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "error" | "warning"; text: string; url?: string } | null>(null);

  if (!state.config) return null;
  const block = envBlock(state.config);

  async function automatic() {
    if (!state.config) return;
    setPending(true);
    setResult(null);
    try {
      const response = await fetch("/api/setup/vercel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          project: project.trim(),
          teamId: teamId.trim(),
          env: Object.fromEntries(envEntries(state.config)),
        }),
      });
      const data = await response.json();
      if (!data.ok) setResult({ tone: "error", text: data.error });
      else setResult({ tone: data.redeployed ? "success" : "warning", text: data.message, url: data.url ?? undefined });
    } catch {
      setResult({ tone: "error", text: "No se pudo contactar al servidor. Usa el camino manual." });
    } finally {
      setToken("");
      setPending(false);
    }
  }

  return (
    <section>
      <StepHeader title="Publica la configuración en Vercel">
        El sitio necesita estas variables para dejar el modo prototipo. Vercel las aplica al
        volver a desplegar.
      </StepHeader>

      <h3 className="font-semibold">Manual</h3>
      <div className="mt-3">
        <Instructions
          items={[
            <>Copia el bloque de variables.</>,
            <>En <ExtLink href="https://vercel.com/dashboard">Vercel</ExtLink>, abre tu proyecto → <strong>Settings → Environment Variables</strong> y pégalo en el campo de clave (Vercel separa las líneas solo). Marca Production, Preview y Development y guarda.</>,
            <>Ve a <strong>Deployments</strong>, abre el menú del último despliegue y elige <strong>Redeploy</strong>.</>,
          ]}
        />
      </div>
      <div className="mt-4">
        <CodeBlock code={block} label="Variables de entorno" />
      </div>
      <p className="mt-2 max-w-2xl text-xs text-muted">
        Para probar en tu computador, pega el mismo bloque en un archivo <code className="rounded bg-ink/10 px-1">.env.local</code> y reinicia <code className="rounded bg-ink/10 px-1">npm run dev</code>.
      </p>

      <details className="mt-8 max-w-2xl rounded-lg border border-line bg-surface p-4">
        <summary className="cursor-pointer font-semibold">Automático, con un token de Vercel (opcional)</summary>
        <div className="mt-4 space-y-4">
          <p className="text-sm text-muted">
            Crea un token en <ExtLink href="https://vercel.com/account/tokens">vercel.com/account/tokens</ExtLink> con
            acceso al equipo del proyecto y una expiración corta. El token se usa una sola vez y no se guarda; bórralo en
            Vercel al terminar.
          </p>
          <Field label="Token de Vercel">
            {(p) => <Input {...p} type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Proyecto en Vercel" hint="Nombre o ID, por ejemplo mi-productora.">
              {(p) => <Input {...p} value={project} onChange={(e) => setProject(e.target.value)} />}
            </Field>
            <Field label="ID del equipo" hint="Solo si el proyecto está en un equipo (team_…).">
              {(p) => <Input {...p} value={teamId} onChange={(e) => setTeamId(e.target.value)} />}
            </Field>
          </div>
          {result && (
            <Notice tone={result.tone}>
              {result.text}
              {result.url && <> <ExtLink href={result.url}>Ver despliegue</ExtLink></>}
            </Notice>
          )}
          <Button onClick={() => void automatic()} disabled={pending || !token.trim() || !project.trim()} variant="secondary">
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Cargar variables y redesplegar
          </Button>
        </div>
      </details>

      <div className="mt-8">
        <Button onClick={next}>Ya publiqué las variables</Button>
      </div>
    </section>
  );
}

function DoneStep({ state }: StepProps) {
  return (
    <section>
      <StepHeader title="Todo listo">
        Cuando Vercel termine el nuevo despliegue (uno o dos minutos), tu sitio dejará el modo
        prototipo y usará tu base de datos.
      </StepHeader>
      <Instructions
        items={[
          <>Abre tu sitio publicado y entra a <strong>/admin/login</strong> con {state.adminEmail ? <strong>{state.adminEmail}</strong> : "tu cuenta de administrador"}.</>,
          <>Si aún ves el aviso de modo prototipo, el despliegue no ha terminado o faltan variables: revisa el paso 6.</>,
          <>Confirma que desactivaste el registro público en Firebase (paso 4) y, si usaste un token de Vercel, bórralo.</>,
          <>Si vas a usar tu propio dominio, agrégalo en Vercel (Settings → Domains) y en Firebase (Authentication → Settings → Authorized domains).</>,
        ]}
      />
      <div className="mt-8 max-w-2xl">
        <Notice tone="warning">
          Este navegador conserva los datos del prototipo. No afectan al sitio publicado; puedes
          borrarlos con Restaurar ejemplo en el panel.
        </Notice>
      </div>
    </section>
  );
}
