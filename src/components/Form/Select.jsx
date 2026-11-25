import { HiChevronUpDown } from "react-icons/hi2";
import { cn } from "../../utils";
import { FIELD_BASE } from "./fieldStyles";

export default function Select({ className, children, ...props }) {
    return (
        <div className="relative min-w-0 flex-1">
            <select className={cn(FIELD_BASE, "appearance-none pl-3 pr-9", className)} {...props}>
                {children}
            </select>
            <HiChevronUpDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        </div>
    );
}
