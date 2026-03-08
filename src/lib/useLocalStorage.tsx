import { useEffect, useState } from "react";

export function useLocalStorage(key: string, initialValue: unknown) {
    const [state, setState] = useState(() => {
        try {
            const item = localStorage.getItem(key)
            const parsedItem = JSON.parse(item!)
            return parsedItem
        } catch (error) {
            return initialValue
        }
    })

    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(state))
    }, [state])

    return {state, setState}
}