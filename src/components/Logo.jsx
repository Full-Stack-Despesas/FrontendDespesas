import { cn } from "../utils";

export default function Logo({ inverted = false, compact = false, className }) {
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <svg viewBox="0 0 64 64" className="size-9 shrink-0" aria-hidden>
                <rect width="64" height="64" rx="16" fill={inverted ? "#f6f1e7" : "hsl(193 53% 19%)"} />
                <path
                    d="M20 18h12.5C42 18 48 24 48 32s-6 14-15.5 14H20z"
                    fill="none"
                    stroke={inverted ? "hsl(193 53% 19%)" : "#f6f1e7"}
                    strokeWidth="5"
                    strokeLinejoin="round"
                />
                <circle cx="46" cy="47" r="6" fill="#f2a516" />
            </svg>
            {!compact && (
                <div className="leading-none">
                    <p className="font-display text-xl font-semibold tracking-tight">Despesas</p>
                    <p className={cn("mt-1 text-[11px] font-medium uppercase tracking-[0.18em]", inverted ? "text-primary-foreground/60" : "text-muted-foreground")}>
                        caderno financeiro
                    </p>
                </div>
            )}
        </div>
    );
}
