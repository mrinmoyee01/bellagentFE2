import '@integration-app/react/styles.css'
import {GmailConnector} from "@/components/integrations_app/GmailConnector.tsx";
import {ConnectIntegrationButton} from "@/components/integrations_app/ConnectIntegrationButton.tsx";

export const TestIntegration = () => {
    return (
        <div style={{ padding: 20 }}>
            <ConnectIntegrationButton>Lets Connect</ConnectIntegrationButton>
            <GmailConnector/>
        </div>
    )
}