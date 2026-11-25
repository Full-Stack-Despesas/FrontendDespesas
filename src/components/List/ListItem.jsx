import { cn } from "../../utils";

export default function ListItem({ grid, onClick, className, children, style }) {
    const interactive = !!onClick;
    return (
        <li
            style={style}
            className={cn(
                "group grid items-center gap-x-4 gap-y-1 px-5 py-3.5 transition-colors animate-fade-in",
                interactive && "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60",
                grid,
                className
            )}
            onClick={onClick}
            onKeyDown={interactive ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick()) : undefined}
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? "button" : undefined}
        >
            {children}
        </li>
    );
}
