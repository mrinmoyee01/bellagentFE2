// hooks/useClickAway.ts
import { useEffect, type RefObject } from "react";

export function useClickAway(ref: RefObject<HTMLElement | null>, handler: () => void) {
    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                handler();
            }
        };
        window.addEventListener("click", handleClick, true); // capture phase
        return () => {
            window.removeEventListener("click", handleClick, true);
        };
    }, [ref, handler]);
}
