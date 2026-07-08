import { useState } from "react"
import ModalElement from "../components/ModalElement"
import LoadingPages from "../components/LoadingPages";

export default function HomePage(){
    

    const [isOpen, setOpen] = useState(false);

    return(
        <div className="w-full h-full flex items-center justify-center">
            <p>Home</p>
        </div>
    )

}