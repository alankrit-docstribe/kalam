import { useState, useEffect, Dispatch, SetStateAction } from "react"

export function usePersistentState<T>(
    key: string,
    initialValue: T
): [T, Dispatch<SetStateAction<T>>] {
    const [state, setState] = useState<T>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem(key)
            if (saved !== null) {
                try {
                    return JSON.parse(saved) as T
                } catch {
                    return saved as T
                }
            }
        }
        return initialValue
    })

    useEffect(() => {
        if (typeof window === "undefined") return

        if (state === null || state === undefined) {
            localStorage.removeItem(key)
            return
        }

        const value = typeof state === "string" ? state : JSON.stringify(state)
        localStorage.setItem(key, value)
    }, [key, state])

    return [state, setState]
}
