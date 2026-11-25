import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AuthValidator(){
    const { autenticated, loading } = useAuth();
    const location = useLocation();

    if(loading) {
        return (
            <div className="flex h-screen items-center justify-center gap-3 text-sm text-muted-foreground">
                <span className="size-4 rounded-full border-2 border-current border-r-transparent animate-spin" aria-hidden />
                Carregando...
            </div>
        )
    }

    if (!autenticated){
        return <Navigate to="/login" state={{from: location}} replace />
    }

    return <Outlet/>
}
