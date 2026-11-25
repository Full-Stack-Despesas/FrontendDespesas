import { cn } from "../../utils";
import { FIELD_BASE } from "./fieldStyles";


/** Campo de texto com ícone ou prefixo opcional (ex.: "R$"). */
export default function Input({ icon: Icon, prefix, className, ...props }) {
    return (
        <div className="relative min-w-0 flex-1">
            {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />}
            {prefix && (
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                    {prefix}
                </span>
            )}
            <input className={cn(FIELD_BASE, "px-3", (Icon || prefix) && "pl-9", className)} {...props} />
        </div>
    );
}
