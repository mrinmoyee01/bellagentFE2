import type {ReactNode} from "react";

export const AuthLayout = ({
                             children,
                             pageTitle,
                         }: {
    children: ReactNode;
    pageTitle?: string;
}) => {

    return (
        <>
            <div>Auth - Header</div>
            {children}
            <div>Auth - Footer</div>
        </>
    );
};
