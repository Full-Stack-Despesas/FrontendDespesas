import { NavLink } from "react-router-dom";
import { useInfraStatus, describeMode, TONE_DOT } from "../infra/infraStatus";
import { cn } from "../utils";

/** Selo da barra lateral: modalidade atual e saúde da API. Leva à página Infraestrutura. */
export default function InfraBadge() {
    const status = useInfraStatus();
    const mode = describeMode(status);

    return (
        <NavLink
            to="/infra"
            title={`${mode.short}: ${mode.statusLabel}`}
            className="mb-3 flex items-center justify-center gap-3 rounded-lg border border-primary-foreground/10 px-3 py-2.5 transition-colors hover:bg-primary-foreground/5 lg:justify-start"
        >
            <span className="relative flex size-2.5 shrink-0">
                {mode.tone === "ok" && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", TONE_DOT.ok)} />}
                <span className={cn("relative inline-flex size-2.5 rounded-full", TONE_DOT[mode.tone])} />
            </span>
            <span className="hidden min-w-0 lg:block">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground/50">Modalidade</span>
                <span className="block truncate text-sm font-medium">{mode.short}</span>
                <span className="block truncate text-xs text-primary-foreground/60">{mode.statusLabel}</span>
            </span>
        </NavLink>
    );
}
