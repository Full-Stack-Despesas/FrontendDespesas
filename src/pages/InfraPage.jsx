import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { IoArrowForward, IoFlashOutline, IoTrashOutline, IoCubeOutline, IoCloudOutline } from "react-icons/io5";
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import { useInfraStatus, describeMode, TONE_DOT } from "../infra/infraStatus";
import { subscribeActivity, getActivity, clearActivity } from "../infra/activityLog";
import api from "../services/api";
import serverlessApi, { FUNCTION_URL } from "../services/serverlessApi";
import { failoverAvailable, useCategorySource } from "../services/categoriesService";
import { cn } from "../utils";

const TONE_BORDER = {
    ok: "border-success/40",
    warn: "border-warning/50",
    down: "border-destructive/50 bg-destructive-soft/40",
    neutral: "border-border",
};

const time = (d) => new Date(d).toLocaleTimeString("pt-BR");

function ago(d) {
    if (!d) return "";
    const s = Math.max(0, Math.round((Date.now() - new Date(d)) / 1000));
    if (s < 60) return `há ${s} s`;
    return `há ${Math.floor(s / 60)} min`;
}

function uptime(sec) {
    if (sec == null) return "—";
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}h ${m}min` : m ? `${m}min ${s}s` : `${s}s`;
}

function statusTone(status) {
    if (typeof status !== "number") return "down";
    if (status < 400) return "ok";
    if (status < 500) return "warn";
    return "down";
}

function useActivity() {
    return useSyncExternalStore(subscribeActivity, getActivity);
}

/* ---------------------------------------------------------------- */

function Node({ icon: Icon, title, subtitle, detail, tone = "neutral", highlight = false }) {
    return (
        <div className={cn("min-w-0 flex-1 rounded-xl border bg-card p-4 shadow-xs transition-colors", TONE_BORDER[tone], highlight && "ring-2 ring-warning")}>
            <div className="flex items-center gap-2">
                <span className={cn("size-2.5 shrink-0 rounded-full", TONE_DOT[tone])} aria-hidden />
                {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
                <p className="truncate text-sm font-semibold">{title}</p>
            </div>
            <p className="mt-1 truncate text-sm text-muted-foreground" title={subtitle}>{subtitle}</p>
            {detail && <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">{detail}</p>}
        </div>
    );
}

function Arrow({ label }) {
    return (
        <div className="flex shrink-0 flex-col items-center justify-center px-1 text-muted-foreground">
            <IoArrowForward className="size-5 rotate-90 sm:rotate-0" aria-hidden />
            {label && <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>}
        </div>
    );
}

function Flow({ eyebrow, children }) {
    return (
        <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row">{children}</div>
        </div>
    );
}

function HealthTimeline({ history }) {
    const color = { ok: "bg-success", "sem-banco": "bg-warning", fora: "bg-destructive" };
    return (
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">Health check da API (a cada 3 s)</p>
                <p className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-success" />ok</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-warning" />banco fora</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-destructive" />API fora</span>
                </p>
            </div>
            <div className="mt-4 flex h-10 items-end gap-1">
                {/* 40 posições fixas: as mais antigas ficam vazias até a linha encher */}
                {Array.from({ length: 40 - history.length }, (_, i) => (
                    <span key={`vazio-${i}`} className="h-full flex-1 rounded-sm bg-muted" />
                ))}
                {history.map((p, i) => (
                    <span
                        key={i}
                        title={`${time(p.time)} · ${p.apiStatus} · ${p.ms} ms`}
                        className={cn("h-full flex-1 rounded-sm", color[p.apiStatus] ?? "bg-muted")}
                    />
                ))}
            </div>
        </div>
    );
}

function LogPanel({ title, description, actions, children, empty }) {
    return (
        <section className="flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-xs">
            <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                <div className="min-w-0">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                {actions}
            </header>
            <div className="max-h-96 overflow-auto font-mono text-xs">
                {empty ? <p className="px-5 py-6 font-sans text-sm text-muted-foreground">{empty}</p> : children}
            </div>
        </section>
    );
}

function LogRow({ when, tag, tagTone, method, path, status, ms, error, failover }) {
    return (
        <div className="grid grid-cols-[auto_auto_auto_1fr_auto_auto] items-center gap-x-3 border-b border-border/60 px-5 py-1.5 last:border-0">
            <span className="text-muted-foreground">{time(when)}</span>
            {tag ? (
                <span className={cn("rounded px-1.5 py-0.5 font-sans text-[10px] font-semibold uppercase", tagTone)}>{tag}</span>
            ) : <span />}
            <span className="font-semibold">{method}</span>
            <span className="truncate" title={error ? `${path} — ${error}` : path}>
                {path}
                {failover && <span className="font-sans font-semibold text-warning"> · contingência</span>}
                {error && <span className="text-destructive"> · {error}</span>}
            </span>
            <span className={cn("font-semibold", { ok: "text-success", warn: "text-warning", down: "text-destructive" }[statusTone(status)])}>{status}</span>
            <span className="w-14 text-right text-muted-foreground">{ms} ms</span>
        </div>
    );
}

/* ---------------------------------------------------------------- */

export default function InfraPage() {
    const status = useInfraStatus();
    const { health, apiStatus, history } = status;
    const mode = describeMode(status);
    const activity = useActivity();
    const categorySource = useCategorySource();
    const failover = failoverAvailable();
    const [filter, setFilter] = useState("todos");
    const [serverLogs, setServerLogs] = useState({ logs: [], container: null, reachable: true });
    const [testing, setTesting] = useState(false);

    // Log do lado do servidor: o que o container da API registrou
    useEffect(() => {
        let alive = true;
        async function load() {
            try {
                const res = await api.get("/infra/logs", { skipLog: true, timeout: 4000 });
                if (alive && res?.data) setServerLogs({ ...res.data, reachable: true });
            } catch {
                if (alive) setServerLogs((s) => ({ ...s, reachable: false }));
            }
        }
        load();
        const t = setInterval(load, 3000);
        return () => { alive = false; clearInterval(t); };
    }, []);

    const lastFunction = useMemo(() => activity.find((e) => e.target === "Function"), [activity]);
    const filtered = filter === "todos" ? activity : activity.filter((e) => e.target === filter);

    async function testFunction() {
        setTesting(true);
        try { await serverlessApi.get("/categorias"); } catch { /* o resultado já aparece no log */ }
        setTesting(false);
    }

    const front = import.meta.env.DEV
        ? { subtitle: "Vite dev server (npm run dev)", detail: window.location.host }
        : { subtitle: "Container web (nginx)", detail: window.location.host };

    const apiTone = apiStatus === "fora" ? "down" : apiStatus === "verificando" ? "neutral" : "ok";
    const dbTone = apiStatus === "ok" ? "ok" : apiStatus === "sem-banco" ? "down" : "neutral";
    const fnTone = !FUNCTION_URL ? "neutral" : lastFunction ? statusTone(lastFunction.status) : "neutral";
    const fnState = !FUNCTION_URL
        ? "não configurada (VITE_FUNCTION_URL vazia)"
        : !failover
            ? "contingência desligada: a API usa o banco local"
            : categorySource === "Function"
                ? "contingência ATIVA: atendendo Categorias"
                : "em espera: assume Categorias se a API cair";
    const fnSubtitle = lastFunction
        ? `${fnState} · última: ${lastFunction.status} em ${lastFunction.ms} ms, ${ago(lastFunction.time)}`
        : fnState;

    return (
        <>
            <PageHeader
                eyebrow="DevOps"
                title="Infraestrutura"
                description="Em qual modalidade a aplicação está rodando, a saúde de cada peça e o log das chamadas ao vivo."
                actions={FUNCTION_URL && (
                    <Button variant="accent" icon={IoFlashOutline} loading={testing} onClick={testFunction}>Chamar a Function</Button>
                )}
            />

            {/* Modalidade atual */}
            <section className={cn("mb-6 rounded-xl border p-6 animate-slide-up", mode.key === "tidb" ? "border-accent/50 bg-accent/10" : "border-primary bg-primary text-primary-foreground")}>
                <p className={cn("text-xs font-semibold uppercase tracking-[0.16em]", mode.key === "tidb" ? "text-muted-foreground" : "text-primary-foreground/60")}>Modalidade atual</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-2xl font-semibold sm:text-3xl">{mode.short}</h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
                        <span className={cn("size-2 rounded-full", TONE_DOT[mode.tone])} />{mode.statusLabel}
                    </span>
                </div>
                <p className={cn("mt-1 text-sm", mode.key === "tidb" ? "text-muted-foreground" : "text-primary-foreground/70")}>{mode.detail}</p>
            </section>

            {/* Arquitetura com o estado de cada peça */}
            <section className="mb-6 grid grid-cols-1 gap-5 rounded-xl border border-border bg-muted/40 p-5">
                <Flow eyebrow="Parte A · Containers (Docker Compose)">
                    <Node icon={IoCubeOutline} title="Front-end" subtitle={front.subtitle} detail={front.detail} tone="ok" />
                    <Arrow label="HTTP" />
                    <Node
                        icon={IoCubeOutline}
                        title="API Express"
                        subtitle={apiStatus === "fora" ? "sem resposta" : `container ${health?.container ?? "—"} · no ar há ${uptime(health?.uptimeSeconds)}`}
                        detail={health?.node ? `Node ${health.node} · :3000` : ":3000"}
                        tone={apiTone}
                    />
                    <Arrow label={mode.key === "container" ? "DNS db" : "TLS"} />
                    <Node
                        icon={mode.key === "tidb" ? IoCloudOutline : IoCubeOutline}
                        title="Banco de dados"
                        subtitle={mode.label}
                        detail={apiStatus === "ok" ? `${health?.mysqlVersion ?? ""} · ${health?.dbLatencyMs ?? "?"} ms` : apiStatus === "sem-banco" ? (health?.error ?? "sem conexão") : "desconhecido"}
                        tone={dbTone}
                    />
                </Flow>
                <Flow eyebrow="Parte B · Serverless (Azure Functions) · contingência de Categorias">
                    <Node icon={IoCubeOutline} title="Front-end" subtitle="Categorias, se a API não responder" detail="mesmo JWT da API" tone="ok" />
                    <Arrow label="HTTPS" />
                    <Node
                        icon={IoCloudOutline}
                        title="Azure Function"
                        subtitle={fnSubtitle}
                        highlight={categorySource === "Function" && failover}
                        detail={FUNCTION_URL ? new URL(FUNCTION_URL).host : "—"}
                        tone={fnTone}
                    />
                    <Arrow label="TLS" />
                    <Node icon={IoCloudOutline} title="Banco de dados" subtitle="TiDB Cloud Serverless" detail="São Paulo · porta 4000" tone={fnTone === "ok" ? "ok" : "neutral"} />
                </Flow>
            </section>

            <div className="mb-6">
                <HealthTimeline history={history} />
            </div>

            {/* Logs */}
            <div className="grid gap-6 xl:grid-cols-2">
                <LogPanel
                    title="Chamadas do navegador"
                    description="Cada requisição feita por esta aba: para o container da API ou para a Function."
                    actions={
                        <div className="flex shrink-0 items-center gap-1">
                            {["todos", "API", "Function"].map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setFilter(f)}
                                    className={cn("rounded-md px-2 py-1 text-xs font-medium", filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}
                                >
                                    {f === "todos" ? "Todos" : f}
                                </button>
                            ))}
                            <Button variant="ghost" size="sm" icon={IoTrashOutline} onClick={clearActivity} title="Limpar" className="px-2" />
                        </div>
                    }
                    empty={filtered.length === 0 && "Nenhuma chamada ainda. Navegue por Despesas, Categorias ou Dashboard, ou use “Chamar a Function”."}
                >
                    {filtered.map((e) => (
                        <LogRow
                            key={e.id}
                            when={e.time}
                            tag={e.target}
                            tagTone={e.target === "Function" ? "bg-accent/20 text-accent-foreground" : "bg-primary/10 text-primary"}
                            method={e.method}
                            path={e.url}
                            status={e.status}
                            ms={e.ms}
                            error={statusTone(e.status) === "ok" ? null : e.error}
                            failover={e.failover}
                        />
                    ))}
                </LogPanel>

                <LogPanel
                    title={`Log do container da API${serverLogs.container ? ` (${serverLogs.container})` : ""}`}
                    description={serverLogs.reachable
                        ? "Requisições atendidas pelo container, vistas pelo lado do servidor."
                        : "Container fora do ar: mostrando os últimos registros recebidos."}
                    actions={!serverLogs.reachable && <span className="shrink-0 rounded-full bg-destructive-soft px-2 py-0.5 text-xs font-semibold text-destructive">offline</span>}
                    empty={serverLogs.logs.length === 0 && "Nenhuma requisição registrada desde que o container subiu."}
                >
                    {serverLogs.logs.map((e) => (
                        <LogRow key={e.id} when={e.time} method={e.method} path={e.path} status={e.status} ms={e.ms} error={e.error} />
                    ))}
                </LogPanel>
            </div>
        </>
    );
}
