import { IoBodyOutline } from "react-icons/io5";

export default function LoadingPages(){
    return (
        <div className="absolute flex flex-col items-center justify-center w-full h-full inset-0 bg-primary-foreground z-10">
            <div className="absolute flex items-center justify-center w-[75vw] h-screen bg-primary-foreground shadow-md  overflow-hidden">
                <span className="animate-jump absolute">
                    <IoBodyOutline size={32} />
                </span>
                <div className="absolute w-[25vw] border-2 border-black rounded-2xl animate-lineTraverse ">
                </div>
            </div>
        </div>
    )
}