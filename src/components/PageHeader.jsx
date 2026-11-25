export default function PageHeader({ eyebrow, title, description, actions }) {
    return (
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-fade-in">
            <div className="min-w-0">
                {eyebrow && (
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <span className="h-px w-6 bg-accent" aria-hidden />
                        {eyebrow}
                    </p>
                )}
                <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
                {description && <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </header>
    );
}
