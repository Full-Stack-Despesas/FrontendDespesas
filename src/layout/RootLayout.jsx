import { Outlet, Link } from "react-router-dom";
import { IoHome } from "react-icons/io5";
import { FaClipboardList } from "react-icons/fa";
import { TbCategoryFilled } from "react-icons/tb";
import { AiFillDashboard } from "react-icons/ai";
import { IoLogOut } from "react-icons/io5";
import { useAuth } from "../contexts/AuthContext";

const BORDERSTYLE = "flex flex-col w-full py-4 items-center border-y border-transparent hover:border-primary hover:bg-primary/40"
const ICONSTYLE = ""
const SIZE = 25;


export default function RootLayout(){

    const { logout } = useAuth();

    return(
        <div className="w-screen flex flex-row min-h-1000px overflow-x-hidden">
            <nav className="flex flex-col w-15 min-w-[5%] items-center bg-white shadow-sm">
                <Link className={BORDERSTYLE} to="/" title="Home"><IoHome size={SIZE} className={ICONSTYLE}/></Link>
                <Link className={BORDERSTYLE} to="/expenses" title="Despesas"><FaClipboardList size={SIZE} className={ICONSTYLE} /></Link>
                <Link className={BORDERSTYLE} to="/categories" title="Categorias"><TbCategoryFilled size={SIZE} className={ICONSTYLE} /></Link>
                <Link className={BORDERSTYLE} to="/dashboard" title="Dashboard"><AiFillDashboard size={SIZE} className={ICONSTYLE} /></Link>
                <Link className={BORDERSTYLE} title="Logout" onClick={logout}><IoLogOut size={SIZE} className={ICONSTYLE} /></Link>
            </nav>
            <main className="flex w-full h-screen">
                <Outlet />
            </main>
        </div>
    )
}