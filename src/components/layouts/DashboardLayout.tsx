import type {ReactNode} from "react";

export const DashboardLayout = ({
                             children,
                         }: {
    children: ReactNode;
}) => {

    return (
        <>
            <div>Dashboard - Header</div>
                {children}
            <div>Dashboard - Footer</div>
        </>
    );
};
