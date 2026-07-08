import { useEffect, useMemo, useState } from "react";
import { getExpenses, postExpenses, putExpenses, deleteExpenses  } from "../services/expensesService";
import { getCategories } from "../services/categoriesService";
import LoadingPages from "../components/LoadingPages";
import ModalElement from "../components/ModalElement";
import { cn } from "../utils";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import { useAuth } from "../contexts/AuthContext";
import { IoIosCloseCircle } from "react-icons/io";
import ErrorMessage from "../components/ErrorMessage";

const INPUTCLASSNAME = cn("border border-border rounded-md px-3 py-2 w-[60%]");
const SELECTSTYLE = "w-[60%]"

function ExpenseModal({
    isOpen, setOpen, clearData, selected, type, setType,
    desc, setDesc, valor, setValor, date, setDate,
    status, setStatus, cateId, setCateId, name,
    categorias, submitting, Action, INPUTCLASSNAME, SELECTSTYLE, delExpense
}) {

    return (
        <ModalElement isOpen={isOpen}>
            <button className="absolute right-2 top-2 cursor-pointer" onClick={() => clearData()}>
                <IoIosCloseCircle size={36} className="hover:text-primary/80" />
            </button>

            {type === "view" && selected &&
                <div className="grid grid-cols-2 bg-card border border-border rounded-lg p-6 w-full gap-4">
                    <div>
                        <p>Descrição</p>
                        <p>{selected.description}</p>
                    </div>

                    <div>
                        <p>Valor</p>
                        <p>{selected.value}</p>
                    </div>

                    <div>
                        <p>Data</p>
                        <p>{selected.date_expense}</p>
                    </div>

                    <div>
                        <p>Status</p>
                        <p>{selected.status}</p>
                    </div>

                    <div>
                        <p>Categoria</p>
                        <p>{name}</p>
                    </div>

                    <div className="flex flex-row gap-4 justify-center">
                        <button className="bg-primary cursor-pointer hover:bg-primary/90 text-primary-foreground py-3 px-5 rounded-md" onClick={() => setType("update")}>Atualizar</button>
                        <button className="bg-destructive cursor-pointer hover:bg-destructive/90 text-primary-foreground py-3 px-5 rounded-md" onClick={() => setType("delete")}>Deletar</button>
                    </div>
                </div>
            }
            {type === "create" &&
                <form onSubmit={Action} className="grid grid-cols-2 bg-card border border-border rounded-lg p-6 w-full gap-4">

                    <div>
                        <FormLabel>
                            Descrição
                        </FormLabel>

                        <input type="text"
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>
                    
                    <div>
                        <FormLabel>
                            Valor
                        </FormLabel>

                        <input type="number"
                            value={valor}
                            onChange={(e) => setValor(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>

                    <div>
                        <FormLabel>
                            Data
                        </FormLabel>

                        <input type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />

                    </div>

                    <div>
                        <FormLabel>
                            Status
                        </FormLabel>

                        <select name="status" onChange={(e) => setStatus(e.target.value)} className={SELECTSTYLE}>
                            <option value="pendente">Pendente</option>
                            <option value="paga">Paga</option>
                        </select>

                    </div>                    
                    
                    <div>
                        <FormLabel>
                            Categoria
                        </FormLabel>

                        <select name="categoria" value={cateId ?? ""} onChange={(e) => setCateId(e.target.value)} className={SELECTSTYLE}>
                            <option value="" disabled>Selecione...</option>
                            {categorias.map((item) => (
                                <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                        </select>
                    </div>

                    <ButtonForm>
                        Criar
                    </ButtonForm>
                </form>
            }
            {type === "update" && selected &&
                <form onSubmit={Action} className="grid grid-cols-2 bg-card border border-border rounded-lg p-6 w-full gap-4">

                    <div>
                        <FormLabel>
                            Descrição
                        </FormLabel>

                        <input type="text"
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>


                    <div>
                        <FormLabel>
                            Valor
                        </FormLabel>

                        <input type="number"
                            value={valor}
                            onChange={(e) => setValor(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>

                    <div>
                        <FormLabel>
                            Data
                        </FormLabel>

                        <input type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>

                    <div>
                        <FormLabel>
                            Status
                        </FormLabel>

                        <select name="status" onChange={(e) => setStatus(e.target.value)} className={SELECTSTYLE}>
                            <option value="pendente">Pendente</option>
                            <option value="paga">Paga</option>
                        </select>
                    </div>

                    <div>
                        <FormLabel>
                            Categoria
                        </FormLabel>

                        <select name="categoria" value={cateId ?? ""} onChange={(e) => setCateId(e.target.value)} className={SELECTSTYLE}>
                            <option value="" disabled>Selecione...</option>
                            {categorias.map((item) => (
                                <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                        </select>
                    </div>

                    <ButtonForm>
                        Atualizar
                    </ButtonForm>
                </form>
            }
            {type === "delete" && selected &&
                <div className="flex flex-row gap-4 items-center justify-center">
                    <p>Quer mesmo deletar essa despesa?</p>
                    <button className="bg-destructive cursor-pointer hover:bg-destructive/90 text-primary-foreground  px-5 rounded-md" onClick={delExpense}>Deletar</button>
                </div>
            }
        </ModalElement>
    )
}

export default function ExpensesPage(){

    const { user } = useAuth();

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


    const [isOpen, setOpen] = useState(false);
    const [type, setType] = useState("view") 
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
        console.log(expenses);
    }, [filters]);

    if(loading && !isOpen){
        return (
            <LoadingPages/>
        )
    }

    return (
        <div className="flex flex-col items-end justify-start w-full bg-primary">
            <div className="w-[95%] mt-[2.5%] flex flex-col items-center  bg-primary-foreground min-h-[95%] p-4 rounded-t-2xl">
                <div className="w-[95%] mt-[2.5%] flex flex-col gap-1">
                    <div className="flex flex-col items-center gap-5 mb-4 w-full">
                        <div className="w-full flex flex-row items-center justify-center mb-10">
                            <p className="text-3xl">Despesas</p>
                            <button className="absolute right-8 py-2 px-4 bg-primary/80 hover:bg-primary mt-2 w-[10%] rounded-md text-primary-foreground" onClick={createExpense}>Cadastrar</button>
                        </div>
                        <div className="w-full grid grid-cols-12 gap-5">
                            <div className="col-span-2 flex flex-col items-center justify-center">
                                <p className="w-full text-center border border-border">Categorias</p>
                                <select name="categoria" value={filtroCategoria ?? ""} onChange={(e) => setFiltroCategoria(e.target.value)} className={cn(INPUTCLASSNAME, "w-full")}>
                                    <option value="">Selecione...</option>
                                    {categorias.map((item) => (
                                        <option key={item.id} value={item.name}>{item.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-span-1">
                                <p className="w-full text-center border border-border">Valor Mín.</p>
                                <input 
                                    type="number" 
                                    value={filtroValorMin ? filtroValorMin : ""} 
                                    disabled={submitting}
                                    placeholder=""
                                    className={cn(INPUTCLASSNAME, "w-full")}
                                    onChange={(e) => setFiltroValorMin(e.target.value)}
                                />
                            </div>
                            <div className="col-span-1">
                                <p className="w-full text-center border border-border">Valor Máx.</p>
                                <input 
                                    type="number" 
                                    value={filtroValorMax ? filtroValorMax : ""} 
                                    disabled={submitting} 
                                    className={cn(INPUTCLASSNAME, "w-full")}   
                                    onChange={(e) => setFiltroValorMax(e.target.value)}
                                />
                            </div>
                            <div className="col-span-2"> 
                                <p className="w-full text-center border border-border">Data Mín.</p>
                                <input 
                                    type="date" 
                                    value={filtroDataMin ? filtroDataMin : ""} 
                                    placeholder="dd/mm/aaaa" 
                                    disabled={submitting}
                                    className={cn(INPUTCLASSNAME, "w-full")} 
                                    onChange={(e) => setFiltroDataMin(e.target.value)}
                                />
                            </div>
                            <div className="col-span-2">
                                <p className="w-full text-center border border-border">Data Máx.</p>
                                <input 
                                    type="date" 
                                    value={filtroDataMax ? filtroDataMax : ""} 
                                    placeholder="dd/mm/aaaa" 
                                    disabled={submitting} 
                                    className={cn(INPUTCLASSNAME, "w-full")}
                                    onChange={(e) => setFiltroDataMax(e.target.value)}
                                />
                            </div>

                            <div className="col-span-2">
                                <p className="w-full text-center border border-border">Status</p>
                                <select name="status" value={filtroStatus ?? ""} onChange={(e) => setFiltroStatus(e.target.value)} className={cn(INPUTCLASSNAME, "w-full")}>
                                    <option value="">Selecione...</option>
                                    <option value="paga">Paga</option>
                                    <option value="pendente">Pendente</option>
                                </select>
                            </div>

                            <div className="col-span-2 flex flex-row gap-2 items-center justify-center">
                                <button onClick={() => ApplyFilters()} className="text-center w-[40%] h-[70%] rounded-md text-primary-foreground bg-primary/80 hover:bg-primary">
                                    Buscar
                                </button>
                                <button onClick={() => ClearFilters()} className="text-center w-[40%] h-[70%] rounded-md text-primary-foreground bg-primary/80 hover:bg-primary">
                                    Limpar
                                </button>
                            </div>
                        </div>

                    </div>
                    {expenses && expensesCreationOrder && expensesCreationOrder.map((item, index, arr) => (
                        <div 
                            key={item.id}
                            className={cn("w-full h-12 border border-border flex flex-row items-center cursor-pointer hover:shadow-md hover:shadow-border/50 transition-duration-300 transition-shadow", index === 0 ? "rounded-t-2xl" : "", index === arr.length - 1 ? "rounded-b-2xl" : "")}
                            onClick={() => {
                                setExpenseData(item);
                                setType("view");
                            }} 
                        >
                            <span className="w-[25%] text-center border-r-2 border-border">
                                {item.date_expense}
                            </span>
                            <span className="w-[25%] text-center border-r-2 border-border">
                                {item.description}
                            </span>
                            <span className="w-[25%] text-center border-r-2 border-border">
                                R$ {item.value}
                            </span>
                            <span className="w-[25%] text-center border-border">
                                {item.status === "pendente" ? "Pendente" : "Paga"}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {error && <ErrorMessage>{error}</ErrorMessage>}

            <ExpenseModal
                isOpen={isOpen}
                setOpen={setOpen}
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
                INPUTCLASSNAME={INPUTCLASSNAME}
                SELECTSTYLE={SELECTSTYLE}
                delExpense={delExpense}
            />
        </div>
    )
}