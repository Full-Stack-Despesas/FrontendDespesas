import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { cn } from "../utils";

/**
 * Modal com cabeçalho, corpo e rodapé.
 * Fecha com Esc ou clique fora (quando `onClose` é passado).
 */
export default function ModalElement({ isOpen, onClose, title, description, eyebrow, footer, size = "md", children }) {
    useEffect(() => {
        if (!isOpen || !onClose) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-primary/40 backdrop-blur-[3px] animate-fade-in" onClick={onClose} aria-hidden />

            <div
                className={cn(
                    "relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-card text-card-foreground shadow-2xl shadow-primary/20 ring-1 ring-border animate-pop-in sm:rounded-2xl",
                    size === "sm" ? "sm:max-w-md" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-xl"
                )}
            >
                {(title || onClose) && (
                    <header className="flex items-start justify-between gap-4 px-6 pt-6">
                        <div className="min-w-0">
                            {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p>}
                            {title && <h2 className="font-display text-2xl font-semibold leading-tight">{title}</h2>}
                            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
                        </div>
                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="-mr-2 -mt-1 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                aria-label="Fechar"
                            >
                                <IoClose className="size-5" />
                            </button>
                        )}
                    </header>
                )}

                <div className="overflow-y-auto px-6 py-5">{children}</div>

                {footer && <footer className="flex items-center gap-2 border-t border-border bg-muted/50 px-6 py-4">{footer}</footer>}
            </div>
        </div>
    );
}
