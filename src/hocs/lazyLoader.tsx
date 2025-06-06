import { Suspense, lazy, type ComponentType, type JSX } from "react";
import PageLoader from "@/components/PageLoader.tsx";

export const lazyLoader = <P extends object>(
    importFn: () => Promise<{ default: React.ComponentType<P> }>,
    wrapper?: (Comp: any) => (props: unknown) => JSX.Element
) => {

    const Component = lazy(importFn);
    const Wrapped = wrapper ? (wrapper(Component) as ComponentType<P>) : Component;

    return (
        <Suspense fallback={<PageLoader />}>
            {/* @ts-expect-error: Suppress missing props error for generic component */}
            <Wrapped />
        </Suspense>
    );
};
