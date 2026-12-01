// Consulta periódica do /health da API para saber em qual modalidade a aplicação
// está rodando (banco do container ou TiDB) e se API e banco estão de pé.
// O polling só roda enquanto algum componente estiver inscrito.
import { useSyncExternalStore } from "react";
import api from "../services/api";

const INTERVAL_MS = 3000;
const HISTORY = 40;

let state = { health: null, apiStatus: "verificando", checkedAt: null, history: [] };
let timer = null;
let inflight = false;
const listeners = new Set();

// Último banco que a API informou. Fica salvo para que, se a API cair e a página for
// recarregada, o front ainda saiba se a contingência pela Function é possível.
const DB_HOST_KEY = "infra:lastDbHost";

export function lastKnownDbHost() {
    try {
        return state.health?.dbHost ?? localStorage.getItem(DB_HOST_KEY) ?? "";
    } catch {
        return state.health?.dbHost ?? "";
    }
}

function rememberDbHost(host) {
    try { if (host) localStorage.setItem(DB_HOST_KEY, host); } catch { /* sem storage: só memória */ }
}

function set(partial) {
    state = { ...state, ...partial };
    listeners.forEach((fn) => fn());
}

async function check() {
    if (inflight) return;
    inflight = true;
    const start = performance.now();
    let apiStatus, health = null;
    try {
        const res = await api.get("/health", { skipLog: true, timeout: 4000, validateStatus: () => true });
        health = res?.data ?? null;
        rememberDbHost(health?.dbHost);
        apiStatus = res?.status === 200 ? "ok" : "sem-banco";
    } catch {
        apiStatus = "fora";
    } finally {
        inflight = false;
    }
    const point = { time: new Date(), apiStatus, ms: Math.round(performance.now() - start) };
    set({
        // Fora do ar: mantém os últimos dados conhecidos do container para exibição
        health: health ?? state.health,
        apiStatus,
        checkedAt: point.time,
        history: [...state.history, point].slice(-HISTORY),
    });
}

function subscribe(fn) {
    listeners.add(fn);
    if (!timer) {
        check();
        timer = setInterval(check, INTERVAL_MS);
    }
    return () => {
        listeners.delete(fn);
        if (listeners.size === 0) {
            clearInterval(timer);
            timer = null;
        }
    };
}

export function useInfraStatus() {
    return useSyncExternalStore(subscribe, () => state);
}

/** Cor do indicador para cada tom de status (classes do Tailwind). */
export const TONE_DOT = {
    ok: "bg-success",
    warn: "bg-warning",
    down: "bg-destructive",
    neutral: "bg-muted-foreground",
};

/** Traduz o estado do health em uma "modalidade" legível. */
export function describeMode({ health, apiStatus }) {
    const host = health?.dbHost ?? lastKnownDbHost();
    let db;
    if (host === "db") db = { key: "container", label: "MySQL no container", short: "Containers", detail: "API e banco no Docker Compose (DNS interno: db)" };
    else if (host.includes("tidbcloud")) db = { key: "tidb", label: "TiDB Cloud Serverless", short: "Integrado · TiDB", detail: "API no container usando o mesmo banco da Azure Function" };
    else if (host) db = { key: "externo", label: host, short: "Banco externo", detail: `API usando o banco em ${host}` };
    else db = { key: "desconhecido", label: "—", short: "Verificando", detail: "Aguardando a primeira resposta da API" };

    const tone = apiStatus === "ok" ? "ok" : apiStatus === "verificando" ? "neutral" : apiStatus === "sem-banco" ? "warn" : "down";
    const statusLabel = {
        ok: "API e banco no ar",
        "sem-banco": "API no ar, banco fora",
        fora: "API fora do ar",
        verificando: "verificando…",
    }[apiStatus];
    return { ...db, tone, statusLabel };
}
