const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 45.9 -> "R$ 45,90" */
export function formatCurrency(value) {
    const n = Number(value);
    return currency.format(Number.isFinite(n) ? n : 0);
}

/** "2025-06-01" -> "01 jun 2025" (sem deslocamento de fuso) */
export function formatDate(value) {
    if (!value) return "—";
    const [y, m, d] = String(value).slice(0, 10).split("-");
    if (!y || !m || !d) return String(value);
    return `${d} ${MESES[Number(m) - 1]} ${y}`;
}

/** "2025-06-01" -> { day: "01", month: "jun" } para selos de data */
export function dateParts(value) {
    if (!value) return { day: "--", month: "" };
    const [, m, d] = String(value).slice(0, 10).split("-");
    return { day: d, month: MESES[Number(m) - 1] ?? "" };
}

export function formatLongToday() {
    return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
}

export function greeting() {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
}

export function initials(name = "") {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("") || "?";
}

/* Paleta de categorias: cada categoria recebe sempre a mesma cor. */
const CATEGORY_COLORS = [
    { bg: "#e6f0ee", fg: "#1f5c55", bar: "#2f7d73" },
    { bg: "#fbefd9", fg: "#8a5a0c", bar: "#e09a1c" },
    { bg: "#f6e3e1", fg: "#8f3329", bar: "#c9574a" },
    { bg: "#e5eaf5", fg: "#2f4a86", bar: "#4f6fb8" },
    { bg: "#efe6f3", fg: "#61387a", bar: "#8b5aa8" },
    { bg: "#e7f1df", fg: "#3f6424", bar: "#6a9a3f" },
    { bg: "#f5e7da", fg: "#7b4620", bar: "#b8733d" },
    { bg: "#e0eef3", fg: "#1f5d73", bar: "#3a8aa6" },
];

export function categoryColor(key = "") {
    let hash = 0;
    for (const ch of String(key)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
}
