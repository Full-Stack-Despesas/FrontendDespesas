import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoAdd, IoPencil, IoTrashOutline, IoReceiptOutline, IoWarningOutline, IoSearch, IoCalendarOutline, IoPricetagOutline, IoOptionsOutline } from "react-icons/io5";
import { getExpenses, postExpenses, putExpenses, deleteExpenses  } from "../services/expensesService";
import { getCategories } from "../services/categoriesService";
import LoadingPages from "../components/LoadingPages";
import ModalElement from "../components/ModalElement";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import Input from "../components/Form/Input";
import Select from "../components/Form/Select";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import ListContainer from "../components/List/ListContainer";
import ListItem from "../components/List/ListItem";
import { StatusBadge, CategoryChip, CategoryMark } from "../components/Badge";
import { useAuth } from "../contexts/AuthContext";
import ErrorMessage from "../components/ErrorMessage";
import { formatCurrency, formatDate, dateParts } from "../utils/format";

const LIST_GRID = "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[88px_minmax(0,1fr)_170px_110px_130px]";

function ExpenseForm({
    desc, setDesc, valor, setValor, date, setDate, status, setStatus,
    cateId, setCateId, categorias, submitting, Action, clearData, submitLabel
}) {
    return (
        <form onSubmit={Action} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
                <FormLabel htmlFor="exp-desc">Descrição</FormLabel>
                <Input id="exp-desc" type="text" placeholder="Ex.: Almoço com a equipe" value={desc} onChange={(e) => setDesc(e.target.value)} disabled={submitting} required autoFocus />
            </div>

            <div>
                <FormLabel htmlFor="exp-valor">Valor</FormLabel>
                <Input id="exp-valor" type="number" step="0.01" min="0" prefix="R$" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} disabled={submitting} required className="tabular-nums" />
            </div>

            <div>
                <FormLabel htmlFor="exp-date" hint="hoje ou antes">Data</FormLabel>
                <Input id="exp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={submitting} required />
            </div>

            <div>
                <FormLabel htmlFor="exp-cat">Categoria</FormLabel>
                <Select id="exp-cat" name="categoria" value={cateId ?? ""} onChange={(e) => setCateId(e.target.value)} disabled={submitting} required>
                    <option value="" disabled>Selecione...</option>
                    {categorias.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                </Select>
            </div>

            <div>
                <FormLabel>Status</FormLabel>
                <div className="grid h-10 grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Status">
                    {[["pendente", "Pendente"], ["paga", "Paga"]].map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={status === value}
                            disabled={submitting}
                            onClick={() => setStatus(value)}
                            className={
                                status === value
                                    ? "rounded-md bg-card text-sm font-semibold shadow-sm " + (value === "paga" ? "text-success" : "text-warning")
                                    : "rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
                            }
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="-mx-6 -mb-5 mt-1 flex justify-end gap-2 border-t border-border bg-muted/50 px-6 py-4 sm:col-span-2">
                <Button variant="ghost" onClick={clearData}>Cancelar</Button>
                <ButtonForm loading={submitting}>{submitLabel}</ButtonForm>
            </div>
        </form>
    );
}

function ExpenseModal({
    isOpen, clearData, selected, type, setType,
    desc, setDesc, valor, setValor, date, setDate,
    status, setStatus, cateId, setCateId, name,
    categorias, submitting, Action, delExpense
}) {
    const formProps = { desc, setDesc, valor, setValor, date, setDate, status, setStatus, cateId, setCateId, categorias, submitting, Action, clearData };

    const titles = {
        view: { eyebrow: "Despesa", title: selected?.description },
        create: { eyebrow: "Nova despesa", title: "Registrar despesa", description: "Preencha os dados do gasto." },
        update: { eyebrow: "Editar despesa", title: selected?.description },
        delete: { eyebrow: "Excluir", title: "Excluir despesa?" },
    };
    const t = titles[type] ?? {};

    let footer = null;
    if (type === "view" && selected) {
        footer = (
            <>
                <Button variant="danger-ghost" icon={IoTrashOutline} onClick={() => setType("delete")}>Excluir</Button>
                <Button className="ml-auto" icon={IoPencil} onClick={() => setType("update")}>Editar</Button>
            </>
        );
    }
    if (type === "delete" && selected) {
        footer = (
            <>
                <Button variant="ghost" className="ml-auto" onClick={() => setType("view")}>Cancelar</Button>
                <Button variant="danger" icon={IoTrashOutline} onClick={delExpense}>Excluir despesa</Button>
            </>
        );
    }

    return (
        <ModalElement isOpen={isOpen} onClose={clearData} eyebrow={t.eyebrow} title={t.title} description={t.description} footer={footer}>
            {type === "view" && selected &&
                <div>
                    <div className="flex items-end justify-between gap-4 rounded-xl bg-muted px-5 py-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Valor</p>
                            <p className="mt-1 font-display text-4xl font-semibold tabular-nums tracking-tight">{formatCurrency(selected.value)}</p>
                        </div>
                        <StatusBadge status={selected.status} className="mb-1.5" />
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
                        <div>
                            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><IoCalendarOutline /> Data</dt>
                            <dd className="mt-1 font-medium">{formatDate(selected.date_expense)}</dd>
                        </div>
                        <div>
                            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><IoPricetagOutline /> Categoria</dt>
                            <dd className="mt-1 flex items-center gap-2 font-medium">
                                {name && <CategoryMark id={selected.categoriaId} name={name} size="sm" />}
                                {name ?? "—"}
                            </dd>
                        </div>
                    </dl>
                </div>
            }
            {type === "create" && <ExpenseForm {...formProps} submitLabel="Registrar despesa" />}
            {type === "update" && selected && <ExpenseForm {...formProps} submitLabel="Salvar alterações" />}
            {type === "delete" && selected &&
                <div className="flex items-start gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                        <IoWarningOutline className="size-5" />
                    </span>
                    <p className="text-sm text-muted-foreground">
                        A despesa <strong className="text-foreground">{selected.description}</strong> de{" "}
                        <strong className="text-foreground tabular-nums">{formatCurrency(selected.value)}</strong> será removida. Esta ação não pode ser desfeita.
                    </p>
                </div>
            }
        </ModalElement>
    )
}

export default function ExpensesPage(){

    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    // Atalho "Nova despesa" da Home chega com state.create = true
    const abrirCriacao = !!location.state?.create;

    const userId = user.id;

    const [expenses, setExpenses] = useState([]);
    const [selected, setSelected] = useState();
    const [categorias, setCategorias] = useState([]);

    const [desc, setDesc] = useState("");
    const [valor, setValor] = useState("");
    const [date, setDate] = useState("");
    const [status, setStatus] = useState("pendente");
    const [cateId, setCateId] = useState("");
    const [name, setName] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [filters, setFilters] = useState({});

    const [filtroCategoria, setFiltroCategoria] = useState("");
    const [filtroValorMin, setFiltroValorMin] = useState(null);
    const [filtroValorMax, setFiltroValorMax] = useState(null);
    const [filtroDataMin, setFiltroDataMin] = useState('');
    const [filtroDataMax, setFiltroDataMax] = useState('');
    const [filtroStatus, setFiltroStatus] = useState('');
/*
    categoria: "",
        valorMin: "",
            valorMax: "",
                dataMin: "",
                    dataMax: ""*/


    const [isOpen, setOpen] = useState(abrirCriacao);
    const [type, setType] = useState(abrirCriacao ? "create" : "view")
    const [submitting, setSubmitting] = useState(false);

    function ApplyFilters(){
        const filtersData = {
            ...(filtroCategoria && { categoria:  filtroCategoria}),
            ...(filtroValorMin && { valorMin: filtroValorMin }),
            ...(filtroValorMax && { valorMax: filtroValorMax }),
            ...(filtroDataMin && { dataIni: filtroDataMin }),
            ...(filtroDataMax && { dataFim: filtroDataMax }),
            ...(filtroStatus && { status: filtroStatus })
        }
        setFilters(filtersData);
        getData(filtersData);
    }

    function ClearFilters(){
        setFiltroCategoria("");
        setFiltroValorMin(null);
        setFiltroValorMax(null);
        setFiltroDataMin("");
        setFiltroDataMax("");
        setFiltroStatus("");
        setFilters({})
    }

    async function getData(filtersData) {
        console.log(filtersData);
        setLoading(true);
        setSubmitting(true)
        try{
            const response = await getExpenses(filtersData);
            const categoriasResponse = await getCategories();
            setExpenses(response.data);
            setCategorias(categoriasResponse.data);
            console.log("setting...")
        } catch (e){
            setError('Erro ao requisitar dados!');
        } finally {
            setLoading(false);
            setSubmitting(false)
        }
    }

    function setExpenseData(expense){
        setOpen(true);
        setSelected(expense);
        setDesc(expense.description);
        setValor(expense.value);
        setDate(expense.date_expense);
        setStatus(expense.status);
        setCateId(expense.categoriaId);

        const categoriaName = categorias?.find(categoria => categoria.id === expense.categoriaId);
        setName(categoriaName?.name);
    }

    async function delExpense(){
        try{
            if(!selected.id){
                return
            }
            await deleteExpenses(selected.id);
            return
        }catch(e){
            setError('Não foi possível deletar a despesa!');
            return
        }finally{
            clearData();
            getData(filters);
        }
    }

    function createExpense() {
        setOpen(true);
        setType("create");
    }

    function clearData(){
        setOpen(false);
        setCateId(null);
        setName("");
        setDate("");
        setValor("");
        setDesc("");
        setStatus("pendente");
        setSubmitting(false)
    }

    async function Action(e){
        e.preventDefault();
        setSubmitting(true);

        try{

            if (isNaN(valor)) {
                setError('Valor precisar ser um número!');
                return
            }

            const hoje = new Date;
            const ano = hoje.getFullYear();
            const mes = String(hoje.getMonth() + 1).padStart(2, '0');
            const dia = String(hoje.getDate()).padStart(2, '0');

            const diaHoje = `${ano}-${mes}-${dia}`;

            if (date > diaHoje) {
                setError('A despesa deve ser uma conta já realizada!');
                return;
            }

            if (status !== "paga" && status !== "pendente") {
                setError('status da despesa inválido:' + status);
                return;
            }

            const data = {
                "description": desc,
                "value": valor,
                "date_expense": date,
                "status": status,
                "categoria_id": cateId,
                "user_id": userId
            }

            switch(type){
                case "create":
                    try{
                        const response = await postExpenses(data);
                    }catch (e){
                        setError('Não foi possível cadastrar a despesa!:' + e);
                        return
                    }
                    break;
                case "update":
                    try{
                        const response = await putExpenses(selected.id, data);
                        return
                    } catch(e){
                        setError('Não foi possível atualizar a despesa!');
                        return
                    }
                    break;
                default:
                    setError('Não foi possível identificar a ação!');
                    break;
            }
        } catch (e){    
            setError('Erro ao realizar a ação!: ' +  e);
        } finally {
            clearData();
            getData(filters)
        }
    }

    const expensesCreationOrder = useMemo(() => [...expenses].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)), [expenses]);

    useEffect(() => {
        getData(filters);
    }, [filters]);

    useEffect(() => {
        // Limpa o state do histórico para o modal não reabrir ao recarregar
        if (abrirCriacao) navigate(location.pathname, { replace: true, state: null });
    }, [abrirCriacao, navigate, location.pathname]);


    const categoriaById = useMemo(() => Object.fromEntries((categorias ?? []).map((c) => [c.id, c])), [categorias]);
    const totalListado = useMemo(() => (expenses ?? []).reduce((acc, e) => acc + (Number(e.value) || 0), 0), [expenses]);
    const filtrosAtivos = Object.keys(filters ?? {}).length;

    return (
        <div>
            <PageHeader
                eyebrow="Movimentações"
                title="Despesas"
                description="Todos os seus gastos em um só lugar. Clique em uma linha para ver, editar ou excluir."
                actions={<Button variant="accent" icon={IoAdd} onClick={createExpense}>Nova despesa</Button>}
            />

            <section className="mb-6 rounded-xl border border-border bg-card p-5 shadow-xs animate-fade-in">
                <div className="mb-4 flex items-center gap-2">
                    <IoOptionsOutline className="size-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold">Filtros</h2>
                    {filtrosAtivos > 0 && (
                        <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                            {filtrosAtivos} {filtrosAtivos === 1 ? "ativo" : "ativos"}
                        </span>
                    )}
                </div>

                <form
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12"
                    onSubmit={(e) => { e.preventDefault(); ApplyFilters(); }}
                >
                    <div className="lg:col-span-3">
                        <FormLabel htmlFor="f-cat">Categoria</FormLabel>
                        <Select id="f-cat" name="categoria" value={filtroCategoria ?? ""} onChange={(e) => setFiltroCategoria(e.target.value)} disabled={submitting}>
                            <option value="">Todas</option>
                            {categorias.map((item) => (
                                <option key={item.id} value={item.name}>{item.name}</option>
                            ))}
                        </Select>
                    </div>

                    <div className="lg:col-span-2">
                        <FormLabel htmlFor="f-status">Status</FormLabel>
                        <Select id="f-status" name="status" value={filtroStatus ?? ""} onChange={(e) => setFiltroStatus(e.target.value)} disabled={submitting}>
                            <option value="">Todos</option>
                            <option value="paga">Paga</option>
                            <option value="pendente">Pendente</option>
                        </Select>
                    </div>

                    <div className="lg:col-span-3">
                        <FormLabel>Valor</FormLabel>
                        <div className="flex items-center gap-2">
                            <Input type="number" min="0" step="0.01" prefix="R$" placeholder="mín." aria-label="Valor mínimo"
                                value={filtroValorMin ? filtroValorMin : ""} disabled={submitting} onChange={(e) => setFiltroValorMin(e.target.value)} />
                            <span className="text-muted-foreground">–</span>
                            <Input type="number" min="0" step="0.01" prefix="R$" placeholder="máx." aria-label="Valor máximo"
                                value={filtroValorMax ? filtroValorMax : ""} disabled={submitting} onChange={(e) => setFiltroValorMax(e.target.value)} />
                        </div>
                    </div>

                    <div className="lg:col-span-4">
                        <FormLabel>Período</FormLabel>
                        <div className="flex items-center gap-2">
                            <Input type="date" aria-label="Data inicial" value={filtroDataMin ? filtroDataMin : ""} disabled={submitting} onChange={(e) => setFiltroDataMin(e.target.value)} />
                            <span className="text-muted-foreground">–</span>
                            <Input type="date" aria-label="Data final" value={filtroDataMax ? filtroDataMax : ""} disabled={submitting} onChange={(e) => setFiltroDataMax(e.target.value)} />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-12">
                        <Button variant="ghost" onClick={() => ClearFilters()} disabled={submitting}>Limpar filtros</Button>
                        <ButtonForm icon={IoSearch} disabled={submitting}>Aplicar filtros</ButtonForm>
                    </div>
                </form>
            </section>

            {loading && !isOpen ? (
                <LoadingPages variant="list" rows={5} />
            ) : (
                <ListContainer
                    grid={LIST_GRID}
                    columns={[
                        { label: "Data" },
                        { label: "Descrição" },
                        { label: "Categoria" },
                        { label: "Status" },
                        { label: "Valor", className: "text-right" },
                    ]}
                    empty={
                        <EmptyState
                            icon={IoReceiptOutline}
                            title={filtrosAtivos ? "Nenhuma despesa encontrada" : "Nenhuma despesa ainda"}
                            description={filtrosAtivos ? "Tente ajustar ou limpar os filtros." : "Registre seu primeiro gasto para começar o caderno."}
                            action={
                                filtrosAtivos
                                    ? <Button variant="secondary" onClick={() => ClearFilters()}>Limpar filtros</Button>
                                    : <Button icon={IoAdd} onClick={createExpense}>Nova despesa</Button>
                            }
                        />
                    }
                    footer={expenses?.length > 0 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                                {expenses.length} {expenses.length === 1 ? "despesa" : "despesas"}{filtrosAtivos ? " no filtro" : ""}
                            </span>
                            <span>
                                <span className="mr-2 text-muted-foreground">Total</span>
                                <span className="font-display text-lg font-semibold tabular-nums">{formatCurrency(totalListado)}</span>
                            </span>
                        </div>
                    )}
                >
                    {expenses && expensesCreationOrder && expensesCreationOrder.map((item) => {
                        const categoria = categoriaById[item.categoriaId];
                        const { day, month } = dateParts(item.date_expense);
                        return (
                            <ListItem
                                key={item.id}
                                grid={LIST_GRID}
                                onClick={() => {
                                    setExpenseData(item);
                                    setType("view");
                                }}
                            >
                                <div className="hidden md:flex md:items-center md:gap-2" title={formatDate(item.date_expense)}>
                                    <span className="font-display text-xl font-semibold tabular-nums leading-none">{day}</span>
                                    <span className="text-xs font-semibold uppercase leading-none text-muted-foreground">{month}<br />{String(item.date_expense).slice(0, 4)}</span>
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate font-medium group-hover:text-primary">{item.description}</p>
                                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground md:hidden">
                                        {formatDate(item.date_expense)} · {item.status === "pendente" ? "Pendente" : "Paga"}
                                    </p>
                                </div>
                                <div className="hidden md:block">
                                    <CategoryChip id={item.categoriaId} name={categoria?.name} />
                                </div>
                                <div className="hidden md:block">
                                    <StatusBadge status={item.status} />
                                </div>
                                <p className="text-right font-semibold tabular-nums">{formatCurrency(item.value)}</p>
                            </ListItem>
                        );
                    })}
                </ListContainer>
            )}

            {error && <ErrorMessage onClose={() => setError('')}>{error}</ErrorMessage>}

            <ExpenseModal
                isOpen={isOpen}
                clearData={clearData}
                selected={selected}
                type={type}
                setType={setType}
                desc={desc}
                setDesc={setDesc}
                valor={valor}
                setValor={setValor}
                date={date}
                setDate={setDate}
                status={status}
                setStatus={setStatus}
                cateId={cateId}
                setCateId={setCateId}
                name={name}
                categorias={categorias}
                submitting={submitting}
                Action={Action}
                delExpense={delExpense}
            />
        </div>
    )
}
