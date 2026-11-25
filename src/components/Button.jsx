import { cn } from "../utils";

const VARIANTS = {
    primary: "bg-primary text-primary-foreground shadow-sm shadow-primary/20 hover:bg-primary/90",
    accent: "bg-accent text-accent-foreground shadow-sm shadow-accent/30 hover:brightness-105",
    secondary: "bg-card text-foreground border border-border shadow-xs hover:bg-muted",
    ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
    danger: "bg-destructive text-destructive-foreground shadow-sm shadow-destructive/20 hover:bg-destructive/90",
    "danger-ghost": "text-destructive hover:bg-destructive-soft",
};

const SIZES = {
    sm: "h-8 px-3 text-sm gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
    lg: "h-12 px-6 text-base gap-2",
};

export default function Button({
    variant = "primary",
    size = "md",
    type = "button",
    icon: Icon,
    loading = false,
    disabled,
    className,
    children,
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none",
                VARIANTS[variant],
                SIZES[size],
                className
            )}
            {...props}
        >
            {loading ? (
                <span className="size-4 rounded-full border-2 border-current border-r-transparent animate-spin" aria-hidden />
            ) : (
                Icon && <Icon className="size-4 shrink-0" aria-hidden />
            )}
            {children}
        </button>
    );
}
