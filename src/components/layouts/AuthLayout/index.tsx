import type { ReactNode } from "react";

export const AuthLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="flex flex-col min-h-screen bg-white dark:bg-neutral-900">
            <main className="flex-grow">{children}</main>
        </div>
    );
};
