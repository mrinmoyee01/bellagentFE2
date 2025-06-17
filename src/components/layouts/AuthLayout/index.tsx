import type { ReactNode } from "react";
import { Header } from "@/components/layouts/AuthLayout/Header.tsx";
import { Footer } from "@/components/layouts/AuthLayout/Footer.tsx";

export const AuthLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="flex flex-col min-h-screen bg-white dark:bg-[var(--dark-background)]">
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
        </div>
    );
};
