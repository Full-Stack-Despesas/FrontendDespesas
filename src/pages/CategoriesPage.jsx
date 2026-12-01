import { getCategories, postCategories, putCategories, deleteCategories, useCategorySource } from "../services/categoriesService";
import { IoAdd, IoPencil, IoTrashOutline, IoPricetagsOutline, IoArrowForward, IoWarningOutline, IoCloudOutline, IoCubeOutline } from "react-icons/io5";
import LoadingPages from "../components/LoadingPages";
import ModalElement from "../components/ModalElement";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import Input from "../components/Form/Input";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { CategoryMark } from "../components/Badge";
import ErrorMessage from "../components/ErrorMessage";
import { useEffect, useState } from "react";
import { categoryColor } from "../utils/format";

function CategoryForm({ name, setName, desc, setDesc, submitting, Action, clearData, submitLabel }) {
    return (
        <form id="category-form" onSubmit={Action} className="grid gap-5">
            <div>
                <FormLabel htmlFor="cat-name">Nome</FormLabel>
                <Input id="cat-name" type="text" placeholder="Ex.: Alimentação" value={name} onChange={(e) => setName(e.target.value)} disabled={submitting} required autoFocus />
            </div>
            <div>
                <FormLabel htmlFor="cat-desc">Descrição</FormLabel>
                <Input id="cat-desc" type="text" placeholder="Ex.: mercado, restaurantes e lanches" value={desc} onChange={(e) => setDesc(e.target.value)} disabled={submitting} required />
            </div>
            <div className="-mx-6 -mb-5 mt-1 flex justify-end gap-2 border-t border-border bg-muted/50 px-6 py-4">
                <Button variant="ghost" onClick={clearData}>Cancelar</Button>
                <ButtonForm loading={submitting}>{submitLabel}</ButtonForm>
            </div>
        </form>
    );
}

function CategoryModal({
    isOpen, clearData, selected, type, setType, desc, setDesc,
    name, setName, submitting, Action, delCategory, readOnly
}) {
    const titles = {
        view: { eyebrow: "Categoria", title: selected?.name },
        create: { eyebrow: "Nova categoria", title: "Criar categoria", description: "Agrupe despesas parecidas para enxergar seus hábitos." },
        update: { eyebrow: "Editar", title: selected?.name },
        delete: { eyebrow: "Excluir", title: "Excluir categoria?" },
    };
    const t = titles[type] ?? {};

    let footer = null;
    if (type === "view" && selected && readOnly) {
        footer = (
            <p className="text-sm text-muted-foreground">
                Editar e excluir dependem da API principal, que está fora do ar. Pela contingência só é possível consultar e cadastrar.
            </p>
        );
    } else if (type === "view" && selected) {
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
                <Button variant="danger" icon={IoTrashOutline} onClick={delCategory}>Excluir categoria</Button>
            </>
        );
    }

    return (
        <ModalElement isOpen={isOpen} onClose={clearData} eyebrow={t.eyebrow} title={t.title} description={t.description} footer={footer} size="sm">
            {type === "view" && selected &&
                <div className="flex items-start gap-4">
                    <CategoryMark id={selected.id} name={selected.name} size="lg" />
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Descrição</p>
                        <p className="mt-1">{selected.description || "Sem descrição."}</p>
                    </div>
                </div>
            }
            {type === "create" &&
                <CategoryForm {...{ name, setName, desc, setDesc, submitting, Action, clearData }} submitLabel="Criar categoria" />
            }
            {type === "update" && selected &&
                <CategoryForm {...{ name, setName, desc, setDesc, submitting, Action, clearData }} submitLabel="Salvar alterações" />
            }
            {type === "delete" && selected &&
                <div className="flex items-start gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                        <IoWarningOutline className="size-5" />
                    </span>
                    <p className="text-sm text-muted-foreground">
                        A categoria <strong className="text-foreground">{selected.name}</strong> será removida. Esta ação não pode ser desfeita.
                    </p>
                </div>
            }
        </ModalElement>
    )
}


/** Mostra por qual rota as categorias foram carregadas: API (principal) ou Function (contingência). */
function SourceBanner({ source }) {
    if (source === "Function") {
        return (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm animate-fade-in">
                <IoCloudOutline className="mt-0.5 size-5 shrink-0 text-warning" />
                <div>
                    <p className="font-semibold text-warning">API principal fora do ar: usando a contingência (Azure Function)</p>
                    <p className="text-muted-foreground">Consultar e cadastrar continuam funcionando pela função serverless, no mesmo banco (TiDB). Editar e excluir voltam quando a API subir.</p>
                </div>
            </div>
        );
    }
    return (
        <p className="-mt-4 mb-6 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <IoCubeOutline className="size-4" /> Dados servidos pela API principal (container)
        </p>
    );
}

export default function CategoriasPage(){
    const source = useCategorySource();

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
                        setError('Não foi possível atualizar a categoria!');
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

    return (
        <div>
            <PageHeader
                eyebrow="Organização"
                title="Categorias"
                description={`${categorias?.length ?? 0} ${categorias?.length === 1 ? "categoria cadastrada" : "categorias cadastradas"}. Clique em uma para ver detalhes ou editar.`}
                actions={<Button variant="accent" icon={IoAdd} onClick={createCategory}>Nova categoria</Button>}
            />

            <SourceBanner source={source} />

            {loading && !isOpen ? (
                <LoadingPages variant="cards" rows={6} />
            ) : categorias?.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categorias.map((item, index) => (
                        <button
                            type="button"
                            key={item.id}
                            onClick={() => {
                                setCategoriaData(item);
                                setType("view");
                            }}
                            style={{ animationDelay: `${index * 40}ms` }}
                            className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 text-left shadow-xs transition-all animate-slide-up hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
                        >
                            <span className="absolute inset-x-0 top-0 h-1" style={{ background: categoryColor(item.id).bar }} aria-hidden />
                            <CategoryMark id={item.id} name={item.name} size="lg" />
                            <p className="mt-4 font-display text-lg font-semibold">{item.name}</p>
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description || "Sem descrição."}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-70 transition-opacity group-hover:opacity-100">
                                Ver detalhes <IoArrowForward className="size-4 transition-transform group-hover:translate-x-1" />
                            </span>
                        </button>
                    ))}

                    <button
                        type="button"
                        onClick={createCategory}
                        className="flex min-h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-5 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-card hover:text-primary"
                    >
                        <IoAdd className="size-7" />
                        <span className="mt-2 text-sm font-medium">Nova categoria</span>
                    </button>
                </div>
            ) : (
                <div className="rounded-xl border border-border bg-card">
                    <EmptyState
                        icon={IoPricetagsOutline}
                        title="Nenhuma categoria ainda"
                        description="Crie categorias como Alimentação ou Transporte para organizar suas despesas."
                        action={<Button icon={IoAdd} onClick={createCategory}>Criar primeira categoria</Button>}
                    />
                </div>
            )}

            {error && <ErrorMessage onClose={() => setError('')}>{error}</ErrorMessage>}

            <CategoryModal
                isOpen={isOpen}
                clearData={clearData}
                selected={selected}
                type={type}
                setType={setType}
                desc={desc}
                setDesc={setDesc}
                name={name}
                setName={setName}
                submitting={submitting}
                Action={Action}
                delCategory={delCategory}
                readOnly={source === "Function"}
            />
        </div>
    )
}
