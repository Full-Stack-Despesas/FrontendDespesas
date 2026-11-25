import { cn } from "../utils";
import { categoryColor as categoryColorFor } from "../utils/format";

const TONES = {
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    neutral: "bg-muted text-muted-foreground",
};

export default function Badge({ tone = "neutral", className, children }) {
    return (
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", TONES[tone], className)}>
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            {children}
        </span>
    );
}

export function StatusBadge({ status, className }) {
    const paga = status === "paga";
    return (
        <Badge tone={paga ? "success" : "warning"} className={className}>
            {paga ? "Paga" : "Pendente"}
        </Badge>
    );
}

/** Selo com a inicial da categoria, sempre na mesma cor. */
export function CategoryMark({ id, name, size = "md", className }) {
    const color = categoryColorFor(id ?? name);
    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-lg font-display font-semibold",
                size === "lg" ? "size-12 text-xl" : size === "sm" ? "size-7 text-xs" : "size-9 text-sm",
                className
            )}
            style={{ backgroundColor: color.bg, color: color.fg }}
            aria-hidden
        >
            {(name ?? "?").trim().charAt(0).toUpperCase() || "?"}
        </span>
    );
}

export function CategoryChip({ id, name }) {
    if (!name) return <span className="text-sm text-muted-foreground">—</span>;
    const color = categoryColorFor(id ?? name);
    return (
        <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: color.bg, color: color.fg }}>
            {name}
        </span>
    );
}
