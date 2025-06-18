import { useIntegrationApp } from '@integration-app/react'
import { useConnections } from '@integration-app/react'
import { useEffect, useState } from 'react'

export const GmailConnector = () => {
    const { open } = useIntegrationApp()
    const { items: connections, refresh, loading } = useConnections()

    const [gmailConnectionId, setGmailConnectionId] = useState<string | null>(null)

    useEffect(() => {
        const gmail = connections.find(c => c.id === 'gmail')
        setGmailConnectionId(gmail?.id ?? null)
    }, [connections])

    const connectGmail = async () => {
        await open()
        await refresh()
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md space-y-4 max-w-xl w-full">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                📧 Gmail Connector
            </h2>

            {loading ? (
                <p className="text-sm text-gray-500">Loading integrations...</p>
            ) : (
                <div className="space-y-3">
                    {connections.map((conn) => (
                        <div
                            key={conn.id}
                            className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-gray-50"
                        >
                            <div className="flex items-center gap-3">
                                {conn.integration?.logoUri && (
                                    <img
                                        src={conn.integration.logoUri}
                                        alt={conn.name}
                                        className="w-8 h-8 rounded-sm"
                                    />
                                )}
                                <div className="text-sm text-gray-700 font-medium">{conn.name}</div>
                            </div>
                            <span
                                className={`text-xs font-semibold rounded-full px-3 py-1 ${
                                    conn.disconnected
                                        ? 'bg-red-100 text-red-600'
                                        : 'bg-green-100 text-green-600'
                                }`}
                            >
                {conn.disconnected ? 'Disconnected' : 'Connected'}
              </span>
                        </div>
                    ))}
                </div>
            )}

            <div className="pt-4">
                {gmailConnectionId ? (
                    <p className="text-sm text-green-600">
                        ✅ Gmail is connected (ID: <code>{gmailConnectionId}</code>)
                    </p>
                ) : (
                    <button
                        onClick={connectGmail}
                        className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
                    >
                        + Connect Gmail
                    </button>
                )}
            </div>
        </div>
    )
}