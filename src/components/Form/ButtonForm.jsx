import { useState } from "react"
import { cn } from "../../utils"

export default function ButtonForm({big, children}){


    const classList = cn(
        "bg-primary text-primary-foreground rounded-md",
        {
            "px-4 py-2": big,
            "px-2 py-1": !big
        }
    )

    return (
        <button type="submit" className={classList}>
            {children}
        </button>
    )
}