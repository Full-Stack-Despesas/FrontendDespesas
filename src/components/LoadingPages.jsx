/** Esqueleto de carregamento. `variant`: "page" (padrão), "list" ou "cards". */
export default function LoadingPages({ variant = "page", rows = 5 }) {
    const list = (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="h-11 border-b border-border bg-muted/60" />
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b border-border/60 px-5 py-4 last:border-0">
                    <div className="skeleton size-10 rounded-lg" />
                    <div className="flex-1 space-y-2">
                        <div className="skeleton h-3.5 w-1/3" />
                        <div className="skeleton h-3 w-1/5" />
                    </div>
                    <div className="skeleton h-4 w-20" />
                </div>
            ))}
        </div>
    );

    const cards = (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-5">
                    <div className="skeleton mb-4 size-12 rounded-lg" />
                    <div className="skeleton mb-2 h-4 w-1/2" />
                    <div className="skeleton h-3 w-3/4" />
                </div>
            ))}
        </div>
    );

    if (variant === "list") return <div aria-busy="true" aria-label="Carregando">{list}</div>;
    if (variant === "cards") return <div aria-busy="true" aria-label="Carregando">{cards}</div>;

    return (
        <div className="space-y-8" aria-busy="true" aria-label="Carregando">
            <div className="space-y-3">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-9 w-64" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-5">
                        <div className="skeleton mb-3 h-3 w-1/2" />
                        <div className="skeleton h-8 w-3/4" />
                    </div>
                ))}
            </div>
            {list}
        </div>
    );
}
