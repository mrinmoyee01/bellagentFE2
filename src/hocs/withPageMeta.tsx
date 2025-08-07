import { type ComponentType, type JSX, useEffect } from "react";

import { envConfig } from "@/configs/env.ts";

interface PageMetaOptions {
    title: string;
    description?: string;
}

export function withPageMeta<P extends JSX.IntrinsicAttributes>(
    Component: ComponentType<P>,
    meta: PageMetaOptions
): ComponentType<P> {
    const WrappedComponent = (props: P) => {
        useEffect(() => {
            document.title = `${meta.title} | ${envConfig.APP_NAME}`;

            if (meta.description) {
                let tag = document.querySelector("meta[name='description']");
                if (!tag) {
                    tag = document.createElement("meta");
                    tag.setAttribute("name", "description");
                    document.head.appendChild(tag);
                }
                tag.setAttribute("content", meta.description);
            }
        }, []);

        return <Component {...props} />;
    };

    return WrappedComponent as ComponentType<P>;
}
