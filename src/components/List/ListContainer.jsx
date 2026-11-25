import { cn } from "../../utils";

/**
 * Tabela em grid.
 * `columns`: [{ label, className }]; `grid`: classes do grid compartilhadas com ListItem.
 */
export default function ListContainer({ columns = [], grid, empty, footer, children }) {
    const hasItems = Array.isArray(children) ? children.length > 0 : !!children;

    return (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            {columns.length > 0 && (
                <div className={cn("hidden items-center gap-4 border-b border-border bg-muted/60 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid", grid)}>
                    {columns.map((col) => (
                        <span key={col.label} className={col.className}>{col.label}</span>
                    ))}
                </div>
            )}

            {hasItems ? <ul className="divide-y divide-border/70">{children}</ul> : empty}

            {footer && <div className="border-t border-border bg-muted/40 px-5 py-3">{footer}</div>}
        </div>
    );
}
