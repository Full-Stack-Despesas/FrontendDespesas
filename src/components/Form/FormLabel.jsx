import { cn } from "../../utils";

export default function FormLabel({ children, htmlFor, hint, className }) {
    return (
        <label htmlFor={htmlFor} className={cn("mb-1.5 flex items-baseline justify-between text-sm font-medium text-foreground/85", className)}>
            <span>{children}</span>
            {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
        </label>
    );
}
