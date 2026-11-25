import { useState, useEffect, useMemo } from "react";
import { IoWalletOutline, IoReceiptOutline, IoTrendingUpOutline, IoTrophyOutline, IoPieChartOutline } from "react-icons/io5";
import { totalExpenses, countExpenses, categoryTotal, lastExpenses } from "../services/dashboardService"
import ErrorMessage from "../components/ErrorMessage"
import LoadingPages from "../components/LoadingPages";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import { CategoryMark, StatusBadge } from "../components/Badge";
import { formatCurrency, formatDate, dateParts, categoryColor } from "../utils/format";

function Panel({ title, subtitle, children }) {
    return (
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs animate-slide-up">
            <div className="mb-5">
                <h2 className="font-display text-xl font-semibold">{title}</h2>
                {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
        </section>
    );
}

export default function DashboardPage() {

    const [sumExpenses, setTotal] = useState({});
    const [quantExpenses, setCount] = useState({});
    const [totalCategory, setTotalCategory] = useState([]);
    const [lastExpensesData, setLastExpenses]= useState([]);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function getData(){
        setLoading(true);
        try{
            const totalResponse = await totalExpenses();
            const countResponse = await countExpenses();
            const byCategoryResponse = await categoryTotal();
            const lastExpensesResponse = await lastExpenses(5);

            setTotal(totalResponse);
            setCount(countResponse);
            setTotalCategory(byCategoryResponse)
            setLastExpenses(lastExpensesResponse);

        }catch(e){
            console.log(e);
            setError('Erro ao requisitar dados!');
        }finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        getData();
    }, [])

    const categories = useMemo(() => {
        const list = (totalCategory ?? []).map((c) => ({
            id: c.categoria_Id,
            name: c["category.name"],
            total: Number(c.totalCategoria) || 0,
        }));
        list.sort((a, b) => b.total - a.total);
        const sum = list.reduce((acc, c) => acc + c.total, 0);
        return list.map((c) => ({ ...c, pct: sum ? (c.total / sum) * 100 : 0 }));
    }, [totalCategory]);

    const total = Number(sumExpenses?.total) || 0;
    const count = Number(quantExpenses?.quantidade) || 0;
    const average = count ? total / count : 0;
    const leader = categories[0];

    if(loading){
        return <LoadingPages/>
    }

    return (
        <div>
            <PageHeader
                eyebrow="Dashboard"
                title="Visão geral"
                description="Um panorama dos seus gastos: quanto, quantas vezes e em quê."
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard highlight label="Total gasto" value={formatCurrency(total)} icon={IoWalletOutline} hint="Todas as despesas" />
                <StatCard label="Despesas" value={count} icon={IoReceiptOutline} hint={count === 1 ? "lançamento" : "lançamentos"} />
                <StatCard label="Ticket médio" value={formatCurrency(average)} icon={IoTrendingUpOutline} hint="por despesa" />
                <StatCard
                    label="Maior categoria"
                    value={leader?.name ?? "—"}
                    icon={IoTrophyOutline}
                    hint={leader ? `${formatCurrency(leader.total)} · ${leader.pct.toFixed(0)}%` : "sem dados"}
                />
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3">
                    <Panel title="Gastos por categoria" subtitle="Participação de cada categoria no total">
                        {categories.length === 0 ? (
                            <EmptyState icon={IoPieChartOutline} title="Nada por aqui ainda" description="Cadastre despesas para ver a distribuição." />
                        ) : (
                            <>
                                {/* Barra empilhada com a proporção de cada categoria */}
                                <div className="mb-6 flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label="Distribuição por categoria">
                                    {categories.map((c) => (
                                        <span key={c.id} style={{ width: `${c.pct}%`, background: categoryColor(c.id).bar }} title={`${c.name}: ${c.pct.toFixed(1)}%`} />
                                    ))}
                                </div>

                                <ul className="space-y-4">
                                    {categories.map((c) => (
                                        <li key={c.id} className="flex items-center gap-4">
                                            <CategoryMark id={c.id} name={c.name} />
                                            <div className="min-w-0 flex-1">
                                                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                                                    <p className="truncate font-medium">{c.name}</p>
                                                    <p className="shrink-0 font-semibold tabular-nums">{formatCurrency(c.total)}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full transition-[width] duration-700"
                                                            style={{ width: `${c.pct}%`, background: categoryColor(c.id).bar }}
                                                        />
                                                    </div>
                                                    <span className="w-10 text-right text-xs font-medium tabular-nums text-muted-foreground">{c.pct.toFixed(0)}%</span>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </Panel>
                </div>

                <div className="lg:col-span-2">
                    <Panel title="Últimas despesas" subtitle="Os lançamentos mais recentes">
                        {lastExpensesData?.length ? (
                            <ul className="-mx-2">
                                {lastExpensesData.map((expense) => {
                                    const { day, month } = dateParts(expense.date_expense);
                                    return (
                                        <li key={expense.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/60">
                                            <div className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-border py-1 leading-none" title={formatDate(expense.date_expense)}>
                                                <span className="font-display text-base font-semibold">{day}</span>
                                                <span className="mt-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{month}</span>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{expense.description}</p>
                                                <StatusBadge status={expense.status} className="mt-1" />
                                            </div>
                                            <p className="shrink-0 text-sm font-semibold tabular-nums">{formatCurrency(expense.value)}</p>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <EmptyState icon={IoReceiptOutline} title="Sem lançamentos" description="As despesas recentes aparecem aqui." />
                        )}
                    </Panel>
                </div>
            </div>

            {error && <ErrorMessage onClose={() => setError('')}>{error}</ErrorMessage>}

        </div>
    )
}
