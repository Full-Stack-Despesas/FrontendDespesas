import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { IoMailOutline, IoLockClosedOutline, IoArrowForward } from "react-icons/io5";
import { postLogin } from "../services/authService";
import FormLabel from "../components/Form/FormLabel";
import ButtonForm from "../components/Form/ButtonForm";
import Input from "../components/Form/Input";
import ErrorMessage from "../components/ErrorMessage";
import Logo from "../components/Logo";

function LedgerIllustration() {
    // Recibo decorativo: só formas, sem dados.
    const rows = [72, 54, 64, 40];
    return (
        <div className="relative mx-auto w-full max-w-sm" aria-hidden>
            <div className="absolute -right-6 -top-6 size-24 rounded-full bg-accent/90 blur-[2px]" />
            <div className="relative rotate-[-3deg] rounded-2xl bg-primary-foreground p-6 text-primary shadow-2xl shadow-black/30">
                <div className="mb-5 flex items-center justify-between">
                    <div className="h-2.5 w-24 rounded-full bg-primary/80" />
                    <div className="h-2.5 w-10 rounded-full bg-primary/20" />
                </div>
                {rows.map((w, i) => (
                    <div key={i} className="flex items-center gap-3 border-b border-dashed border-primary/15 py-3 last:border-0">
                        <span className="size-8 rounded-lg" style={{ background: ["#e6f0ee", "#fbefd9", "#f6e3e1", "#e5eaf5"][i] }} />
                        <div className="h-2 rounded-full bg-primary/25" style={{ width: `${w}%` }} />
                        <div className="ml-auto h-2.5 w-12 rounded-full bg-primary/60" />
                    </div>
                ))}
                <div className="mt-4 flex items-center justify-between border-t-2 border-primary pt-4">
                    <div className="h-2.5 w-14 rounded-full bg-primary/50" />
                    <div className="h-4 w-20 rounded-full bg-accent" />
                </div>
            </div>
        </div>
    );
}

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

    return (
        <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
            <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground ledger-lines lg:flex lg:flex-col">
                <Logo inverted />

                <div className="my-auto py-12">
                    <LedgerIllustration />
                </div>

                <div className="max-w-md">
                    <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight">
                        Cada real, <em className="text-accent not-italic">no seu lugar.</em>
                    </h2>
                    <p className="mt-4 text-primary-foreground/70">
                        Registre gastos, organize por categoria e acompanhe para onde o dinheiro está indo.
                    </p>
                </div>
            </aside>

            <main className="flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-sm animate-slide-up">
                    <Logo className="mb-10 lg:hidden" />

                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Acesso</p>
                    <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Bem-vindo de volta</h1>
                    <p className="mt-2 text-sm text-muted-foreground">Entre com seu e-mail e senha para continuar.</p>

                    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                        <div>
                            <FormLabel htmlFor="email">E-mail</FormLabel>
                            <Input
                                id="email"
                                type="email"
                                icon={IoMailOutline}
                                placeholder="voce@email.com"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={submitting}
                                className="h-11"
                                required
                            />
                        </div>

                        <div>
                            <FormLabel htmlFor="password">Senha</FormLabel>
                            <Input
                                id="password"
                                type="password"
                                icon={IoLockClosedOutline}
                                placeholder="••••••"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={submitting}
                                className="h-11"
                                required
                            />
                        </div>

                        <ButtonForm big loading={submitting} className="mt-2 w-full">
                            Entrar
                            {!submitting && <IoArrowForward className="size-4" />}
                        </ButtonForm>
                    </form>
                </div>
            </main>

            {error && <ErrorMessage title="Não foi possível entrar" onClose={() => setError('')}>{error}</ErrorMessage>}
        </div>
    )
}
