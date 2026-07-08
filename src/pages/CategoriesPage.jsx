import { getCategories, postCategories, putCategories, deleteCategories } from "../services/categoriesService";
import LoadingPages from "../components/LoadingPages";
import ModalElement from "../components/ModalElement";
import { cn } from "../utils";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import { IoIosCloseCircle } from "react-icons/io";
import ErrorMessage from "../components/ErrorMessage";
import { useEffect, useState } from "react";

const INPUTCLASSNAME = cn("border border-border rounded-md px-3 py-2 w-[60%]");
const SELECTSTYLE = "w-[60%]"

function CategoryModal({
    isOpen, setOpen, clearData, selected, type, setType, desc, setDesc, 
    name, setName, categorias, submitting, Action, INPUTCLASSNAME, SELECTSTYLE, delCategory
}) {

    return (
        <ModalElement isOpen={isOpen}>
            <button className="absolute right-2 top-2 cursor-pointer" onClick={() => clearData()}>
                <IoIosCloseCircle size={36} className="hover:text-primary/80" />
            </button>

            {type === "view" && selected &&
                <div className="grid grid-cols-2 bg-card border border-border rounded-lg p-6 w-full gap-4">
                    <div>
                        <p>Nome</p>
                        <p>{selected.name}</p>
                    </div>

                    <div>
                        <p>Descrição</p>
                        <p>{selected.description}</p>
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
                            Nome
                        </FormLabel>

                        <input type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>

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

                    <ButtonForm>
                        Criar
                    </ButtonForm>
                </form>
            }
            {type === "update" && selected &&
                <form onSubmit={Action} className="grid grid-cols-2 bg-card border border-border rounded-lg p-6 w-full gap-4">

                    <div>
                        <FormLabel>
                            Nome
                        </FormLabel>

                        <input type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={INPUTCLASSNAME}
                            disabled={submitting}
                            required
                        />
                    </div>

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

                    <ButtonForm>
                        Atualizar
                    </ButtonForm>
                </form>
            }
            {type === "delete" && selected &&
                <div className="flex flex-row gap-4 items-center justify-center">
                    <p>Quer mesmo deletar essa categoria?</p>
                    <button className="bg-destructive cursor-pointer hover:bg-destructive/90 text-primary-foreground  px-5 rounded-md" onClick={delCategory}>Deletar</button>
                </div>
            }
        </ModalElement>
    )
}


export default function CategoriasPage(){

    const [selected, setSelected] = useState();
    const [categorias, setCategorias] = useState([]);

    const [desc, setDesc] = useState("");
    const [name, setName] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isOpen, setOpen] = useState(false);
    const [type, setType] = useState("view") 
    const [submitting, setSubmitting] = useState(false);

    async function getData() {
        setLoading(true);
        setSubmitting(true)
        try{
            const categoriasResponse = await getCategories();
            setCategorias(categoriasResponse.data);
        } catch (e){
            setError('Erro ao requisitar dados!');
        } finally {
            setLoading(false);
            setSubmitting(false)
        }
    }

    function setCategoriaData(categoria){
        setOpen(true);
        setSelected(categoria);
        setName(categoria.name)
        setDesc(categoria.description);
    }

    async function delCategory(){
        try{
            if(!selected.id){
                return
            }
            await deleteCategories(selected.id);
            return
        }catch(e){
            setError('Não foi possível deletar a categoria!');
            return
        }finally{
            clearData();
            getData();
        }
    }

    function createCategory() {
        setOpen(true);
        setType("create");
    }

    function clearData(){
        setOpen(false);
        setName("");
        setDesc("");
        setSubmitting(false)
    }

    async function Action(e){
        e.preventDefault();
        setSubmitting(true);

        try{

            const data = {
                "name": name,
                "description": desc,
            }

            switch(type){
                case "create":
                    try{
                        const response = await postCategories(data);
                    }catch (e){
                        console.log(e);
                        setError('Não foi possível cadastrar a categoria!:' + e);
                        return
                    }
                    break;
                case "update":
                    try{
                        const response = await putCategories(selected.id, data);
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
            getData()
        }
    }

    useEffect(() => {
        getData();
    }, []);

    if(loading && !isOpen){
        return (
            <LoadingPages/>
        )
    }

    return (
        <div className="flex flex-col items-end justify-start w-full bg-primary">
            <div className="w-[95%] mt-[2.5%] flex flex-col items-center  bg-primary-foreground min-h-[95%] p-4 rounded-t-2xl">
                <div className="w-[95%] mt-[2.5%] flex flex-col gap-1">
                    <div className="flex items-center gap-5 mb-4 w-full">
                        <p className="text-3xl">Categorias</p>
                        <button className="justify-start py-2 px-4 bg-primary/80 hover:bg-primary mt-2 w-[10%] rounded-md text-primary-foreground" onClick={createCategory}>Cadastrar</button>
                    </div>
                    {categorias && categorias.map((item, index, arr) => (
                        <div 
                            key={item.id}
                            className={cn("w-full h-12 border border-border flex flex-row items-center cursor-pointer hover:shadow-md hover:shadow-border/50 transition-duration-300 transition-shadow", index === 0 ? "rounded-t-2xl" : "", index === arr.length - 1 ? "rounded-b-2xl" : "")}
                            onClick={() => {
                                setCategoriaData(item);
                                setType("view");
                            }}
                        >
                            <span className="w-[50%] text-center border-r-2 border-border">
                                {item.name}
                            </span>
                            <span className="w-[50%] text-center">
                                {item.description}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {error && <ErrorMessage>{error}</ErrorMessage>}

            <CategoryModal
                isOpen={isOpen}
                setOpen={setOpen}
                clearData={clearData}
                selected={selected}
                type={type}
                setType={setType}
                desc={desc}
                setDesc={setDesc}
                name={name}
                setName={setName}
                categorias={categorias}
                submitting={submitting}
                Action={Action}
                INPUTCLASSNAME={INPUTCLASSNAME}
                SELECTSTYLE={SELECTSTYLE}
                delCategory={delCategory}
            />
        </div>
    )
}