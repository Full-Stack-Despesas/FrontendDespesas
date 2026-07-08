

export default function ErrorMessage({ children }){
    return (
        <div className=" fixed bottom-4 right-4 p-3 w-[80%] h-[80%] border border-border sm:w-100 sm:h-50 bg-red-400 rounded-3xl shadow-2xs">
            <div className="w-full h-full border-2 border-red-300 rounded-3xl">
                <p className=" w-full h-full p-4 text-border">
                    {children}
                </p>
            </div>
        </div>
    )
}