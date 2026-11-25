import { useEffect, useRef } from "react";
import { IoAlertCircle, IoClose } from "react-icons/io5";

/** Aviso de erro no canto da tela. Some sozinho após alguns segundos se `onClose` existir. */
export default function ErrorMessage({ children, onClose, title = "Algo deu errado" }) {
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    });

    // O timer reinicia só quando a mensagem muda, não a cada render da página.
    useEffect(() => {
        if (!closeRef.current) return;
        const t = setTimeout(() => closeRef.current?.(), 6000);
        return () => clearTimeout(t);
    }, [children]);

    return (
        <div
            role="alert"
            className="fixed bottom-4 right-4 left-4 z-[60] flex items-start gap-3 rounded-xl border border-destructive/20 bg-card p-4 shadow-xl shadow-primary/10 animate-slide-up sm:left-auto sm:w-96"
        >
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                <IoAlertCircle className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground break-words">{children}</p>
            </div>
            {onClose && (
                <button type="button" onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Fechar aviso">
                    <IoClose className="size-4" />
                </button>
            )}
        </div>
    );
}
