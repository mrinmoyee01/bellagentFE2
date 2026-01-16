import type { ReactNode } from "react";
import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";

import { ThemeProvider } from "@/Providers/ThemeProvider.tsx";
import { persistor, store } from "@/store/store.ts";
import { ImageCacheProvider } from "@/contexts/ImageCacheContext.tsx";
import { IntegrationProvider } from "@/Providers/IntegrationProvider.tsx";
import { CookieConsentProvider } from "@/contexts/CookieConsentContext.tsx";
import { NotificationSocketProvider } from "@/Providers/NotificationSocketProvider";
import { envConfig } from "@/configs/env";

export const Providers = ({ children }: { children: ReactNode }) => {
	console.log("last update on jan 16 11:58AM", envConfig);
	return (
		<ThemeProvider>
			<Provider store={store}>
				<ImageCacheProvider>
					<IntegrationProvider>
						<CookieConsentProvider>
							<PersistGate loading={null} persistor={persistor}>
								{(bootstrapped) =>
									bootstrapped ? (
										<NotificationSocketProvider>{children}</NotificationSocketProvider>
									) : null
								}
							</PersistGate>
						</CookieConsentProvider>
					</IntegrationProvider>
				</ImageCacheProvider>
			</Provider>
		</ThemeProvider>
	);
};
