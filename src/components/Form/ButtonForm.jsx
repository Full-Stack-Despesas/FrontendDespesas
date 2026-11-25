import Button from "../Button";

/** Botão de envio de formulário. `big` mantém a API antiga. */
export default function ButtonForm({ big, size, children, ...props }) {
    return (
        <Button type="submit" size={size ?? (big ? "lg" : "md")} {...props}>
            {children}
        </Button>
    );
}
