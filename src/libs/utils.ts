import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

import { USER_ROLES, type typeUserRole } from "@/helpers/constants";

type DebounceOptions = {
    leading?: boolean;
    trailing?: boolean;
    maxWait?: number;
};

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function debounce<F extends (...args: never[]) => void>(
    func: F,
    wait: number,
    options: DebounceOptions = {}
): (...args: Parameters<F>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let lastCallTime: number | null = null;
    let lastArgs: Parameters<F> | null = null;
    let leadingCalled = false;

    const invoke = (args: Parameters<F>) => {
        lastCallTime = Date.now();
        lastArgs = null;
        func(...args);
    };

    const later = () => {
        const timeSinceLastCall = Date.now() - (lastCallTime ?? 0);

        if (options.maxWait && timeSinceLastCall >= options.maxWait) {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = null;
            if (lastArgs) invoke(lastArgs);
        } else if (options.trailing !== false && lastArgs) {
            timeoutId = setTimeout(() => {
                timeoutId = null;
                if (lastArgs) invoke(lastArgs);
            }, wait);
        } else {
            timeoutId = null;
        }
    };

    return (...args: Parameters<F>) => {
        const now = Date.now();
        const isLeading = options.leading && !timeoutId;

        lastArgs = args;
        lastCallTime = now;

        if (timeoutId) clearTimeout(timeoutId);

        if (isLeading && !leadingCalled) {
            leadingCalled = true;
            invoke(args);
        }

        timeoutId = setTimeout(() => {
            later();
            leadingCalled = false;
        }, wait);
    };
}

export const getRolePathCorrection = (
    role: typeUserRole,
    path: string
): { isInPath: boolean; expectedPathByRole: string } => {
    const rolePrefixes: Record<typeUserRole, string> = {
        [USER_ROLES.ADMIN]: '/dashboard/admin',
        [USER_ROLES.MANAGER]: '/dashboard/manager',
        [USER_ROLES.SUBSCRIBER]: '/dashboard/subscriber'
    };

    const expectedPrefix = rolePrefixes[role];

    return {
        isInPath: path.startsWith(expectedPrefix),
        expectedPathByRole: expectedPrefix,
    };
};