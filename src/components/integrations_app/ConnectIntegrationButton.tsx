import React from 'react'
import { IntegrationAppClient } from '@integration-app/sdk'
import { envConfig } from '@/configs/env.ts'

interface ConnectIntegrationButtonProps {
    onClose?: () => void
    children?: React.ReactNode
}

export const ConnectIntegrationButton: React.FC<ConnectIntegrationButtonProps> = ({
                                                                                      onClose,
                                                                                      children = 'Connect Integration',
                                                                                  }) => {
    const handleClick = async () => {
        try {
            const integrationApp = new IntegrationAppClient({
                token: envConfig.INTEGRATION_WORKSPACE_JWT_TOKEN,
            })
            await integrationApp.open({ onClose })
        } catch (err) {
            console.error('🔴 Failed to open Integration UI:', err)
            alert('Could not open integration. Please try again.')
        }
    }

    return (
        <button
            onClick={handleClick}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
            {children}
        </button>
    )
}
