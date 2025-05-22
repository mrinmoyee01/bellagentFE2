import type {ReactNode} from "react";

export const DashboardLayout = ({
                             children,
                             pageTitle,
                         }: {
    children: ReactNode;
    pageTitle?: string;
}) => {

    return (
        <>
            <div>Dashboard - Header</div>
                {children}
            <div>Dashboard - Footer</div>
        </>
    );
};
