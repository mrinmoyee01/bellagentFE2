import type { ReactNode } from "react";
import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";

import { ThemeProvider } from "@/Providers/ThemeProvider.tsx";
import { persistor, store } from "@/store/store.ts";
import { ImageCacheProvider } from "@/contexts/ImageCacheContext.tsx";
import { IntegrationProvider } from "@/Providers/IntegrationProvider.tsx";
import { CookieConsentProvider } from "@/contexts/CookieConsentContext.tsx";

export const Providers = ({ children }: { children: ReactNode }) => {
	return (
		<ThemeProvider>
			<Provider store={store}>
				<ImageCacheProvider>
					<IntegrationProvider>
						<CookieConsentProvider>
							<PersistGate loading={null} persistor={persistor}>
								{(bootstrapped) => (bootstrapped ? children : null)}
							</PersistGate>
						</CookieConsentProvider>
					</IntegrationProvider>
				</ImageCacheProvider>
			</Provider>
		</ThemeProvider>
	);
};
