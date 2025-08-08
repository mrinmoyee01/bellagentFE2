import type { ReactNode } from "react";

import SideNavbar from "@/components/layouts/DashboardLayout/SideNavbar";

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="flex">
            <SideNavbar />

            <div className="w-full max-h-screen overflow-auto px-8 py-6">

                {/*<div className="flex justify-between items-stretch sticky top-0 z-10 bg-background border-b border-[var(--gray-300)] dark:border-[var(--gray-600)] h-[72px] px-2 mb-4">
                    <div className="flex items-center">
                        <h2 className="text-xl font-semibold text-foreground tracking-tight">
                            Template 3
                        </h2>
                    </div>

                    <div className="flex items-center">
                        <ThemeSwitcher2 />
                    </div>
                </div>*/}

                {/* Main Content */}
                {/* <div className="flex"> */}
                    {/* <div className="w-full max-h-screen overflow-auto px-8 pt-4 pb-8"> */}
                        {children}
                    {/* </div> */}
                {/* </div> */}
            </div>
        </div>
    );
};
