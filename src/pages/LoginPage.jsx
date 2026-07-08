import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { postLogin } from "../services/authService";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import { cn } from "../utils";
import ErrorMessage from "../components/ErrorMessage";

export default function LoginPage(){
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/'

    async function handleSubmit(e) {
        e.preventDefault()
        setSubmitting(true);
        setError('');
        

        try{
            const data = {
                "email": email,
                "password": password
            }
            const response = await postLogin(data);
            console.log("Resposta API", response)
            if(response){
                login(response.data.user, response.data.token);
            }
            navigate(from, { replace: true })
        }catch(e){
            setError('E-mail ou senha inválidos');
            console.log(e);
        } finally {
            setSubmitting(false);
        }
    }

    const INPUTCLASSNAME = cn("border border-border rounded-md px-3 py-2");
    
    return (
        <div className="w-full h-screen flex items-center justify-center bg-muted">
            <div className="">
                <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-6 w-full max-w-sm flex flex-col gap-4">

                    <FormLabel>
                        E-mail
                    </FormLabel>
                    <input
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={INPUTCLASSNAME}
                        disabled={submitting}
                        required 
                    />

                    <FormLabel>
                        Senha
                    </FormLabel>
                    <input 
                        type="password"
                        placeholder="******"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={INPUTCLASSNAME}
                        disabled={submitting}
                        required 
                    />

                    <ButtonForm big>
                        Entrar
                    </ButtonForm>
                </form>

                {error && <ErrorMessage>{error}</ErrorMessage>}

            </div>
        </div>
    )
}