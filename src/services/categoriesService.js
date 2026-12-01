import { useSyncExternalStore } from "react";
import api from "./api";
import serverlessApi, { FUNCTION_URL } from "./serverlessApi";
import { lastKnownDbHost } from "../infra/infraStatus";

// Categorias usam a API Express (container) como rota principal. Se ela não responder,
// consultar e cadastrar passam para a Azure Function, que é a rota de contingência (failover).
//
// A contingência só faz sentido quando a API e a Function usam o MESMO banco (TiDB).
// No modo totalmente local a API usa o MySQL do container, que a Function na nuvem
// não alcança: cair para a Function mostraria dados de outro banco.
export const failoverConfigured = Boolean(FUNCTION_URL);

export function failoverAvailable() {
    return failoverConfigured && lastKnownDbHost().includes("tidbcloud");
}

/* ---- De onde vieram as categorias na última chamada (API ou Function) ---- */
let source = "API";
const listeners = new Set();

function setSource(next) {
    if (next === source) return;
    source = next;
    listeners.forEach((fn) => fn());
}

export function useCategorySource() {
    return useSyncExternalStore(
        (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
        () => source
    );
}

/**
 * A API "não está funcionando" quando não houve resposta (container parado, porta fechada)
 * ou quando respondeu com erro de servidor/gateway. Erros 4xx (validação) não acionam a contingência.
 * Obs.: o interceptor de api.js transforma 401/500 em resposta vazia, por isso `!response` também conta.
 */
function apiUnavailable(error, { safeToRetry }) {
    if (!error) return true; // resposta vazia (500 engolido pelo interceptor)
    const status = error.response?.status;
    if (status) return status >= 502 && status <= 504;
    // Sem resposta. Timeout em POST não conta: o cadastro pode ter sido feito e duplicaríamos.
    return safeToRetry || error.code !== "ECONNABORTED";
}

async function withFailover(primary, fallback, { safeToRetry }) {
    let failure;
    try {
        const response = await primary();
        if (response) {
            setSource("API");
            return response.data;
        }
    } catch (e) {
        failure = e;
        if (!apiUnavailable(e, { safeToRetry }) || !failoverAvailable()) throw e;
    }
    if (!failoverAvailable()) throw failure ?? new Error("API indisponível");
    const response = await fallback();
    setSource("Function");
    return response.data;
}

export function getCategories() {
    return withFailover(
        () => api.get("/categories", { timeout: 4000 }),
        () => serverlessApi.get("/categorias", { failover: true }),
        { safeToRetry: true }
    );
}

export async function getCategoriesById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
}

export function postCategories(data) {
    return withFailover(
        () => api.post("/categories", data, { timeout: 8000 }),
        () => serverlessApi.post("/categorias", data, { failover: true }),
        { safeToRetry: false }
    );
}

export async function putCategories(id, data) {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
}

export async function deleteCategories(id) {
    await api.delete(`/categories/${id}`);
}
