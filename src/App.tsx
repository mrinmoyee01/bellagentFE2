import { ToastContainer } from "react-toastify";

import { AppRoutes } from "@/routes";
import { Providers } from "@/Providers";
import GlobalProgressBar from "@/components/GlobalProgressBar";
import { CookieConsent } from "@/components/cookies/CookieConsent";
/*  */
const App = () => (
	<Providers>
		<GlobalProgressBar />
		<AppRoutes />
		<CookieConsent />
		<ToastContainer style={{ zIndex: 10001 }} />
	</Providers>
);

export default App;
