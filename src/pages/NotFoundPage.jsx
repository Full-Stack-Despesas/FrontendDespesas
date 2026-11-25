import { Link } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";

export default function NotFoundPage(){
    return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center animate-fade-in">
            <p className="font-display text-[7rem] font-semibold leading-none tracking-tighter text-primary/20 sm:text-[9rem]">
                4<span className="text-accent">0</span>4
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold">Página não encontrada</h1>
            <p className="mt-2 max-w-sm text-muted-foreground">Essa página saiu do caderno. Confira o endereço ou volte para o início.</p>
            <Link
                to="/"
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
                <IoArrowBack className="size-4" /> Voltar ao início
            </Link>
        </div>
    )
}
