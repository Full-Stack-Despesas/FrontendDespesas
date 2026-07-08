
export default function ModalElement({ children, isOpen }){
    
    if(isOpen === true){
        return (
            <div className="fixed inset-0 bg-primary/80 p-2 flex items-center justify-center">
                <div className="absolute text-primary bg-primary-foreground w-[80%] h-fit p-4 rounded-2xl shadow-2xs">
                    {children}
                </div>
            </div>
        ) 
    }
    return
}