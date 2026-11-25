import { cn } from "../utils";

/** Indicador numérico. `highlight` usa o fundo escuro com destaque âmbar. */
export default function StatCard({ label, value, hint, icon: Icon, highlight = false, className }) {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-xl border p-5 animate-slide-up",
                highlight ? "border-primary bg-primary text-primary-foreground ledger-lines" : "border-border bg-card shadow-xs",
                className
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <p className={cn("text-xs font-semibold uppercase tracking-wider", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>{label}</p>
                {Icon && (
                    <span className={cn("flex size-8 items-center justify-center rounded-lg", highlight ? "bg-accent text-accent-foreground" : "bg-muted text-foreground/70")}>
                        <Icon className="size-4" />
                    </span>
                )}
            </div>
            <p className="mt-3 font-display text-3xl font-semibold tracking-tight tabular-nums truncate">{value}</p>
            {hint && <p className={cn("mt-1 text-sm", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>{hint}</p>}
        </div>
    );
}
