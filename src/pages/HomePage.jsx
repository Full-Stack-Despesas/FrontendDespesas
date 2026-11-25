import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IoAdd, IoPricetagsOutline, IoPieChartOutline, IoArrowForward, IoWalletOutline, IoReceiptOutline } from "react-icons/io5";
import { useAuth } from "../contexts/AuthContext";
import { totalExpenses, countExpenses, lastExpenses } from "../services/dashboardService";
import StatCard from "../components/StatCard";
import { StatusBadge } from "../components/Badge";
import { formatCurrency, formatDate, formatLongToday, greeting } from "../utils/format";

const SHORTCUTS = [
    {
        to: "/expenses",
        state: { create: true },
        icon: IoAdd,
        title: "Nova despesa",
        text: "Registre um gasto em poucos segundos.",
        accent: true,
    },
    { to: "/categories", icon: IoPricetagsOutline, title: "Categorias", text: "Organize seus gastos por tipo." },
    { to: "/dashboard", icon: IoPieChartOutline, title: "Dashboard", text: "Veja para onde o dinheiro vai." },
];

export default function HomePage(){
    const { user } = useAuth();
    const firstName = user?.name?.split(" ")[0] ?? "";

    const [summary, setSummary] = useState(null);

    useEffect(() => {
        let alive = true;
        Promise.all([totalExpenses(), countExpenses(), lastExpenses(3)])
            .then(([total, count, last]) => alive && setSummary({ total: total?.total, count: count?.quantidade, last: last ?? [] }))
            .catch(() => alive && setSummary({ total: 0, count: 0, last: [] }));
        return () => { alive = false; };
    }, []);

    return (
        <div className="space-y-10">
            <header className="animate-fade-in">
                <p className="text-sm font-medium text-muted-foreground first-letter:uppercase">{formatLongToday()}</p>
                <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                    {greeting()}, <span className="text-primary underline decoration-accent decoration-4 underline-offset-[6px]">{firstName}</span>.
                </h1>
                <p className="mt-3 max-w-lg text-muted-foreground">Aqui está um resumo rápido do seu caderno de despesas.</p>
            </header>

            <section className="grid gap-4 sm:grid-cols-2">
                <StatCard
                    highlight
                    label="Total registrado"
                    icon={IoWalletOutline}
                    value={summary ? formatCurrency(summary.total) : <span className="skeleton inline-block h-8 w-40 opacity-30" />}
                    hint="Soma de todas as despesas"
                />
                <StatCard
                    label="Lançamentos"
                    icon={IoReceiptOutline}
                    value={summary ? summary.count ?? 0 : <span className="skeleton inline-block h-8 w-16" />}
                    hint="Despesas cadastradas"
                />
            </section>

            <section>
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Atalhos</h2>
                <div className="grid gap-4 md:grid-cols-3">
                    {SHORTCUTS.map(({ to, state, icon: Icon, title, text, accent }) => (
                        <Link
                            key={title}
                            to={to}
                            state={state}
                            className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
                        >
                            <span className={accent ? "flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground" : "flex size-10 items-center justify-center rounded-lg bg-muted text-primary"}>
                                <Icon className="size-5" />
                            </span>
                            <p className="mt-4 font-display text-lg font-semibold">{title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                                Abrir <IoArrowForward className="size-4 transition-transform group-hover:translate-x-1" />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {summary?.last?.length > 0 && (
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Lançamentos recentes</h2>
                        <Link to="/expenses" className="text-sm font-medium text-primary hover:underline">Ver todos</Link>
                    </div>
                    <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
                        {summary.last.map((e) => (
                            <li key={e.id} className="flex items-center gap-4 px-5 py-3.5">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">{e.description}</p>
                                    <p className="text-xs text-muted-foreground">{formatDate(e.date_expense)}</p>
                                </div>
                                <StatusBadge status={e.status} className="hidden sm:inline-flex" />
                                <p className="w-28 text-right font-semibold tabular-nums">{formatCurrency(e.value)}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    )
}
