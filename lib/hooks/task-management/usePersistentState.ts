import { useState, useEffect, useRef, Dispatch, SetStateAction } from "react"

function readStoredValue<T>(key: string): T | undefined {
    if (typeof window === "undefined") return undefined

    try {
        const saved = window.localStorage.getItem(key)
        if (saved === null) return undefined
        try {
            return JSON.parse(saved) as T
        } catch {
            return saved as unknown as T
        }
    } catch {
        return undefined
    }
}

export function usePersistentState<T>(
    key: string,
    initialValue: T
): [T, Dispatch<SetStateAction<T>>] {
    const initialValueRef = useRef(initialValue)
    initialValueRef.current = initialValue
    const [state, setState] = useState<T>(() => {
        const storedValue = readStoredValue<T>(key)
        return storedValue !== undefined ? storedValue : initialValueRef.current
    })
    const [hasHydrated, setHasHydrated] = useState(false)

    useEffect(() => {
        const storedValue = readStoredValue<T>(key)
        if (storedValue !== undefined) {
            setState(storedValue)
        } else {
            setState(initialValueRef.current)
        }
        setHasHydrated(true)
    }, [key])

    useEffect(() => {
        if (typeof window === "undefined" || !hasHydrated) return

        if (state === null || state === undefined) {
            localStorage.removeItem(key)
            return
        }

        const value = typeof state === "string" ? state : JSON.stringify(state)
        localStorage.setItem(key, value)
    }, [key, state, hasHydrated])

    return [state, setState]
}
