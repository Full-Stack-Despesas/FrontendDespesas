import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AuthValidator(){
    const { autenticated, loading } = useAuth();
    const location = useLocation();

    if(loading) {
        return <p className='p-4 text-muted-foreground'>Carregando...</p>
    }

    if (!autenticated){
        return <Navigate to="/login" state={{from: location}} replace />
    }

    return <Outlet/>
}