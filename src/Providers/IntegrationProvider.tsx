import { IntegrationAppProvider } from '@integration-app/react'
import type { ReactNode } from "react";

import { envConfig } from "@/configs/env.ts";

export function IntegrationProvider({ children }: { children: ReactNode }) {
    return (
        <IntegrationAppProvider
            /*fetchToken={async () => {
                const res = await fetch('/api/integration-token')
                const data = await res.json()
                return data.token
            }}*/
            token={envConfig.INTEGRATION_WORKSPACE_JWT_TOKEN}
        >
            {children}
        </IntegrationAppProvider>
    )
}