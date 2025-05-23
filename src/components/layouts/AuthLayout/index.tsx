import type {ReactNode} from "react";
import Header from "@/components/layouts/AuthLayout/Header.tsx";

export const AuthLayout = ({
                               children,
                           }: {
    children: ReactNode;
}) => {

    return (
        <>
            <Header />
            {children}
            <div>Auth - Footer</div>
        </>
    );
};
