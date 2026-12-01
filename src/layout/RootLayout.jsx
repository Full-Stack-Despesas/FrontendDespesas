import { Outlet, NavLink } from "react-router-dom";
import { IoHomeOutline, IoReceiptOutline, IoPricetagsOutline, IoPieChartOutline, IoLogOutOutline, IoServerOutline } from "react-icons/io5";
import { useAuth } from "../contexts/AuthContext";
import Logo from "../components/Logo";
import InfraBadge from "../components/InfraBadge";
import { cn } from "../utils";
import { initials } from "../utils/format";

const NAV = [
    { to: "/", label: "Início", icon: IoHomeOutline, end: true },
    { to: "/expenses", label: "Despesas", icon: IoReceiptOutline },
    { to: "/categories", label: "Categorias", icon: IoPricetagsOutline },
    { to: "/dashboard", label: "Dashboard", icon: IoPieChartOutline },
    { to: "/infra", label: "Infraestrutura", icon: IoServerOutline },
];

function NavItem({ to, label, icon: Icon, end }) {
    return (
        <NavLink
            to={to}
            end={end}
            title={label}
            className={({ isActive }) =>
                cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    "justify-center lg:justify-start",
                    isActive
                        ? "bg-primary-foreground/10 text-primary-foreground"
                        : "text-primary-foreground/60 hover:bg-primary-foreground/5 hover:text-primary-foreground"
                )
            }
        >
            {({ isActive }) => (
                <>
                    <span
                        className={cn(
                            "absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent transition-opacity",
                            isActive ? "opacity-100" : "opacity-0"
                        )}
                        aria-hidden
                    />
                    <Icon className={cn("size-5 shrink-0", isActive && "text-accent")} />
                    <span className="hidden lg:inline">{label}</span>
                </>
            )}
        </NavLink>
    );
}

export default function RootLayout() {
    const { logout, user } = useAuth();

    return (
        <div className="flex h-screen w-full overflow-hidden bg-background">
            <nav className="flex w-[72px] shrink-0 flex-col bg-primary px-3 py-5 text-primary-foreground lg:w-64 lg:px-4">
                <div className="mb-8 flex justify-center px-1 lg:justify-start">
                    <Logo inverted compact className="lg:hidden" />
                    <Logo inverted className="hidden lg:flex" />
                </div>

                <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground/40 lg:block">Menu</p>
                <div className="flex flex-col gap-1">
                    {NAV.map((item) => (
                        <NavItem key={item.to} {...item} />
                    ))}
                </div>

                <div className="mt-auto border-t border-primary-foreground/10 pt-4">
                    <InfraBadge />
                    <div className="mb-3 hidden items-center gap-3 px-2 lg:flex">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-foreground">
                            {initials(user?.name)}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{user?.name}</p>
                            <p className="truncate text-xs text-primary-foreground/50">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={logout}
                        title="Sair"
                        className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-foreground/60 transition-colors hover:bg-primary-foreground/5 hover:text-primary-foreground lg:justify-start"
                    >
                        <IoLogOutOutline className="size-5 shrink-0" />
                        <span className="hidden lg:inline">Sair</span>
                    </button>
                </div>
            </nav>

            <main className="flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
