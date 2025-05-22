import type {ReactNode} from "react";
import Header from "@/components/layouts/AuthLayout/Header.tsx";

export const AuthLayout = ({
                               children,
                               pageTitle,
                           }: {
    children: ReactNode;
    pageTitle?: string;
}) => {

    return (
        <>
            <Header />
            {children}
            <div>Auth - Footer</div>
        </>
    );
};
