import { useState, useEffect } from "react";
import { totalExpenses, countExpenses, categoryTotal, lastExpenses } from "../services/dashboardService"
import ErrorMessage from "../components/ErrorMessage"
import LoadingPages from "../components/LoadingPages";
import { cn } from "../utils";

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
            const lastExpensesResponse = await lastExpenses(4);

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

    if(loading){
        return <LoadingPages/>
    }

return (
        <div className="flex flex-col items-end justify-start w-full bg-primary">
            <div className="w-[95%] mt-[2.5%] flex flex-col items-center  bg-primary-foreground min-h-[95%] p-4 rounded-t-2xl">
                <div className="w-[95%] mt-[2.5%] flex flex-col gap-1 items-center">
                <p className="text-4xl mb-5">Dashboard</p>

                    <section className="w-full flex flex-row items-center justify-center gap-5">
                        <div className="w-[45%] shadow-2xl rounded-2xl min-h-60 flex flex-col items-center border-2 border-border">
                            <div className="flex items-center justify-center w-full h-30 text-2xl border-b-2 border-border">Gasto das Despesas</div>
                            <div className="flex items-center justify-center w-full h-30 text-3xl">R$ {sumExpenses.total}</div>
                        </div>

                        <div className="w-[45%] shadow-2xl rounded-2xl min-h-60 flex flex-col items-center border-2 border-border">
                            <p className="flex items-center justify-center w-full h-30 text-2xl border-b-2 border-border">Número de Despesas</p>
                            <p className="flex items-center justify-center w-full h-30 text-3xl">{quantExpenses.quantidade} Despesas</p>
                        </div>
                    </section>

                    <section className="w-full flex flex-row items-start gap-5 justify-center mt-5">
                        <div className="w-[50%] h-fit flex-flex-col items-center justify-center gap-2">
                            <p className="text-2xl">Gastos por Categoria</p>
                            {totalCategory.map((categoria, index, arr) => (
                                <div 
                                    key={categoria.categoria_Id}
                                    className={cn("w-full h-12 border border-border flex flex-row items-center cursor-pointer hover:shadow-md hover:shadow-border/50 transition-duration-300 transition-shadow", index === 0 ? "rounded-t-2xl" : "", index === arr.length - 1 ? "rounded-b-2xl" : "")}
                                >
                                    <span className="w-[50%] text-center border-r-2 border-border">
                                        {categoria["category.name"]}
                                    </span>
                                    <span className="w-[50%] text-center border-border">
                                        R${categoria.totalCategoria}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="w-[50%] h-fit flex-flex-col items-center justify-center gap-2">
                            <p className="text-2xl">Últimas Despesas</p>
                            {lastExpensesData.map((expense, index, arr) => (
                                <div
                                    key={expense.id}
                                    className={cn("w-full h-12 border border-border flex flex-row items-center cursor-pointer hover:shadow-md hover:shadow-border/50 transition-duration-300 transition-shadow", index === 0 ? "rounded-t-2xl" : "", index === arr.length - 1 ? "rounded-b-2xl" : "")}
                                >
                                    <span className="w-[50%] text-center border-r-2 border-border">
                                        {expense.description}
                                    </span>
                                    <span className="w-[50%] text-center border-border">
                                        {expense.status}
                                    </span>
                                </div>
                            ))

                            }
                        </div>

                    </section>

                </div>
            </div>

            {error && <ErrorMessage>{error}</ErrorMessage>}

        </div>
    )
}