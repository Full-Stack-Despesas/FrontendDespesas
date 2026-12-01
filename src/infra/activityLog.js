// Registro, em memória, de cada chamada que o navegador faz à API Express (container)
// e à Azure Function (serverless). Alimenta a página "Infraestrutura".
const MAX = 150;
let entries = [];
let seq = 0;
const listeners = new Set();

function emit() {
    listeners.forEach((fn) => fn());
}

export function subscribeActivity(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function getActivity() {
    return entries;
}

export function clearActivity() {
    entries = [];
    emit();
}

function record(target, config, status, error) {
    if (config?.skipLog) return;
    const start = config?.metadata?.start ?? performance.now();
    const entry = {
        id: ++seq,
        time: new Date(),
        target,
        method: (config?.method ?? "get").toUpperCase(),
        url: config?.url ?? "",
        status,
        failover: Boolean(config?.failover),
        ms: Math.round(performance.now() - start),
        error,
    };
    entries = [entry, ...entries].slice(0, MAX);
    emit();
}

/**
 * Liga o registro em uma instância do axios. Precisa ser chamada logo após o
 * axios.create, antes dos outros interceptors, para enxergar a resposta original.
 */
export function instrument(instance, target) {
    instance.interceptors.request.use((config) => {
        config.metadata = { start: performance.now() };
        return config;
    });
    instance.interceptors.response.use(
        (response) => {
            record(target, response.config, response.status);
            return response;
        },
        (error) => {
            const status = error.response?.status ?? (error.code === "ECONNABORTED" ? "timeout" : "sem conexão");
            record(target, error.config, status, error.response?.data?.error ?? error.message);
            return Promise.reject(error);
        }
    );
    return instance;
}
